import { spawnSync } from 'node:child_process'
import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, readSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, relative, sep } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { hasFixedExecutionRecordArtifact } from './execution-record-artifact.mjs'
import { validateJsonSchema } from './json-schema.mjs'

export const EXECUTION_RECORDS_FILENAME = 'execution-records.v1.json'
const CATALOG_SIDECAR_FILENAME = 'catalog-metadata.v1.json'
const MAX_RECORD_BYTES = 64 * 1024
const MAX_SIDECAR_BYTES = 256 * 1024
const MAX_MANIFEST_BYTES = 512 * 1024
const ENTRY_ID = /^[a-z0-9][a-z0-9-]{0,159}$/u
const JSON_TOKENS = /("(?:[^"\\]|\\[\s\S])*")([\t\r\n ]*:)?|[{}\[\]]/gu
const require = createRequire(import.meta.url)
let schemaValidators

function validators() {
  if (!schemaValidators) {
    const Ajv = require('ajv')
    const ajv = new Ajv({ strict: true, strictTypes: false, strictRequired: false, validateFormats: false })
    const schema = (name) => JSON.parse(readFileSync(new URL('../../schemas/' + name, import.meta.url), 'utf8'))
    schemaValidators = {
      record: ajv.compile(schema('execution-records.v1.schema.json')),
      sidecar: schema('catalog-metadata.v1.schema.json'),
    }
  }
  return schemaValidators
}

function diagnostic(code, file, path, message) {
  return { level: 'error', code, file, path, message }
}

export function executionRecordIndexInvocation(root, environment = process.env) {
  // Inspect this checkout's index, without inherited Git config/paths or a
  // configured fsmonitor program. Older Git treats "false" as a hook path.
  return {
    args: ['--no-optional-locks', '-c', 'core.fsmonitor=', 'ls-files', '--stage', '-z', '--', ':(glob)**/' + EXECUTION_RECORDS_FILENAME],
    options: {
      cwd: root,
      encoding: 'utf8',
      env: Object.fromEntries(Object.entries(environment).filter(([key]) => !/^GIT_/iu.test(key))),
    },
  }
}

// The optional record is the only new reserved filename. Check the index too: a
// gitlink can be uninitialized or absent in the working tree.
export function validateExecutionRecordLocations(root) {
  const errors = []
  const misplaced = (file) => diagnostic('execution-records-location', file, '$', '实测记录只允许放在 entries/<id>/execution-records.v1.json')
  for (const file of [EXECUTION_RECORDS_FILENAME, 'entries/' + EXECUTION_RECORDS_FILENAME]) {
    if (lstatSync(join(root, file), { throwIfNoEntry: false })) errors.push(misplaced(file))
  }
  if (!lstatSync(join(root, '.git'), { throwIfNoEntry: false })) return errors

  const { args, options } = executionRecordIndexInvocation(root)
  const index = spawnSync('git', args, options)
  if (index.status !== 0) {
    return [...errors, diagnostic('execution-records-index', EXECUTION_RECORDS_FILENAME, '$', '无法核对 Git 索引中的实测记录文件类型')]
  }
  for (const item of index.stdout.split('\0').filter(Boolean)) {
    const tab = item.indexOf('\t')
    const file = item.slice(tab + 1)
    const parts = file.split('/')
    if (parts.length !== 3 || parts[0] !== 'entries' || !ENTRY_ID.test(parts[1]) || parts[2] !== EXECUTION_RECORDS_FILENAME) {
      const display = file.replace(/[\u0000-\u001f\u007f-\u009f]/gu, '\uFFFD')
      if (!errors.some((error) => error.file === display)) errors.push(misplaced(display))
    } else if (!/^(?:100644|100755) [a-f0-9]+ 0$/u.test(item.slice(0, tab))) {
      errors.push(diagnostic('execution-records-file-type', file, '$', 'Git 索引中的实测记录必须是普通文件，不能是符号链接、gitlink 或冲突条目'))
    }
  }
  return errors
}

function readBoundedEntryFile(file, entriesDir, entryDir, maxBytes) {
  const initial = lstatSync(file, { throwIfNoEntry: false })
  if (!initial) return {}
  if (!initial.isFile() || !lstatSync(entriesDir).isDirectory() || !lstatSync(entryDir).isDirectory()) {
    return { nonregular: true }
  }
  if (initial.size > maxBytes) return { tooLarge: true }

  // Use the verified descriptor and cap the read even if another process grows
  // or replaces the path after lstat. Nonblocking open avoids a replaced FIFO.
  const flags = constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0)
  const fd = openSync(file, flags)
  try {
    const current = fstatSync(fd)
    if (!current.isFile() || current.dev !== initial.dev || current.ino !== initial.ino) return { nonregular: true }
    if (current.size > maxBytes) return { tooLarge: true }
    const bytes = Buffer.alloc(maxBytes + 1)
    let length = 0
    while (length < bytes.length) {
      const count = readSync(fd, bytes, length, bytes.length - length, null)
      if (count === 0) break
      length += count
    }
    return length > maxBytes ? { tooLarge: true } : { bytes: bytes.subarray(0, length) }
  } finally {
    closeSync(fd)
  }
}

// JSON.parse has already checked the grammar. Tokenize only strings and scopes
// to compare decoded property names without implementing another JSON parser.
function jsonStringIssue(text, manifest) {
  const containers = []
  for (const [token, quoted, member] of text.matchAll(JSON_TOKENS)) {
    if (quoted !== undefined) {
      const value = JSON.parse(quoted)
      if (!manifest && /[\uD800-\uDFFF]/u.test(value)) return '记录不能包含未配对的 UTF-16 代理项'
      if (!manifest && /[\u0000-\u0008\u000b-\u001f\u007f-\u009f]/u.test(value)) return '记录不能包含禁用的控制字符'
      if (member) {
        const members = containers.at(-1)
        if (members.has(value)) return 'JSON 对象不能包含重复成员（含转义后同名的成员）'
        members.add(value)
      }
    } else if (token === '{' || token === '[') {
      containers.push(token === '{' ? new Set() : null)
    } else {
      containers.pop()
    }
  }
  return null
}

function parseStrictJson(bytes, { manifest = false } = {}) {
  let text
  try {
    text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    return { issue: ['encoding', '必须使用严格 UTF-8'] }
  }
  if (text.startsWith('\uFEFF')) return { issue: ['encoding', 'UTF-8 JSON 不得包含 BOM'] }
  if (text.startsWith('version https://git-lfs.github.com/spec/v1')) {
    return { issue: ['file-type', '必须直接保存 JSON，不能使用 Git LFS 指针'] }
  }
  try {
    const value = JSON.parse(text)
    const issue = jsonStringIssue(text, manifest)
    return issue ? { issue: ['json', issue] } : { value }
  } catch {
    return { issue: ['json', '必须是合法 JSON'] }
  }
}

function subjectIssue(subject, entryDir, manifest, sidecar) {
  if (manifest?.type !== 'mcp' || manifest.id !== basename(entryDir) || subject.entryId !== manifest.id ||
      sidecar?.identity?.id !== manifest.id || sidecar.identity.kind !== 'service' ||
      sidecar.spec?.kind !== 'service' || sidecar.spec.protocol !== 'mcp') {
    return ['$.subject.entryId', '实测记录仅适用于同一目录、manifest 和 canonical sidecar 的 MCP 服务']
  }
  if (sidecar.release?.state !== 'known' || sidecar.release.version !== manifest.version ||
      subject.releaseVersion !== sidecar.release.version) {
    return ['$.subject.releaseVersion', '实测记录必须绑定 manifest 和 canonical sidecar 中同一个已知发布版本']
  }
  const content = sidecar.provenance?.content
  if (!hasFixedExecutionRecordArtifact(content, manifest)) {
    return ['$.subject', 'V1 实测记录只支持包类型 MCP，须同时核对固定版本、内容 ref、SHA-256 和包启动选择器']
  }
  if (subject.contentRef !== content.ref) return ['$.subject.contentRef', '内容 ref 必须与 canonical sidecar 完全一致']
  if (subject.contentSha256 !== content.sha256.toLowerCase()) {
    return ['$.subject.contentSha256', '内容 SHA-256 必须与 canonical sidecar 一致']
  }
  return null
}

function sequenceIssue(events) {
  if (events[0].type !== 'user' || !['assistant', 'tool_result'].includes(events.at(-1).type)) {
    return ['', '实测记录须以用户消息开始，以助手消息或终态工具结果结束']
  }
  let nextCall = 1
  const pending = new Map()
  for (const [index, event] of events.entries()) {
    const path = '[' + index + ']'
    if (event.type === 'user' && pending.size > 0) return [path, '下一条用户消息之前必须关闭所有已声明调用']
    if (event.type === 'tool_call') {
      if (event.call !== nextCall) return [path + '.call', '调用编号必须按首次出现的顺序从 1 连续递增']
      pending.set(event.call, null)
      nextCall += 1
    }
    if (event.type === 'tool_approval' || event.type === 'tool_result') {
      if (!pending.has(event.call)) return [path + '.call', '审批或结果必须引用尚未关闭的调用']
      const decision = pending.get(event.call)
      if (event.type === 'tool_approval') {
        if (decision !== null) return [path, '同一调用只能记录一次观察到的审批']
        pending.set(event.call, event.decision)
      } else {
        if (decision === 'rejected' && event.dispatch === 'responded') return [path, '被拒绝的调用不可记为已收到 MCP 响应']
        pending.delete(event.call)
      }
    }
  }
  if (nextCall === 1) return ['', '至少需要一个实际声明的目标工具调用']
  if (pending.size > 0) return ['', '每个调用都必须有且仅有一条结果摘要']
  return null
}

export function validateEntryExecutionRecords(root, entryDir, manifest) {
  const recordPath = join(entryDir, EXECUTION_RECORDS_FILENAME)
  const file = relative(root, recordPath).split(sep).join('/')
  const entriesDir = join(root, 'entries')
  let canonicalSidecar = null
  const reject = (kind, path, message) => ({
    diagnostics: [diagnostic('execution-records-' + kind, file, path, message)],
    canonicalSidecar,
  })
  let record
  try {
    record = readBoundedEntryFile(recordPath, entriesDir, entryDir, MAX_RECORD_BYTES)
  } catch {
    return reject('read', '$', '无法读取实测记录')
  }
  if (record.nonregular) return reject('file-type', '$', '实测记录必须是普通文件，不可使用符号链接、gitlink 或其他文件类型')
  if (record.tooLarge) return reject('size', '$', '实测记录原始字节数不得超过 64 KiB')
  if (!record.bytes) return { diagnostics: [] }

  const { value, issue: recordIssue } = parseStrictJson(record.bytes)
  if (recordIssue) return reject(recordIssue[0], '$', recordIssue[1])
  const check = validators()
  if (!check.record(value)) return reject('schema', check.record.errors[0].instancePath || '$', '实测记录不符合 V1 Schema')

  // 与客户端对同一提交的读取一致。普通安装清单仍沿用原字符串规则。
  try {
    const parent = readBoundedEntryFile(join(entryDir, 'manifest.json'), entriesDir, entryDir, MAX_MANIFEST_BYTES)
    if (!parent.bytes) return reject('subject', '$.subject', '与实测记录绑定的 manifest.json 必须是最多 512 KiB 的普通文件')
    const parsed = parseStrictJson(parent.bytes, { manifest: true })
    if (parsed.issue) return reject('subject', '$.subject', 'manifest.json ' + parsed.issue[1])
    if (!isDeepStrictEqual(parsed.value, manifest)) return reject('subject', '$.subject', '校验过程中 manifest.json 已变化')
  } catch {
    return reject('subject', '$.subject', '无法核验该条目的 manifest.json')
  }

  let sidecar
  try {
    sidecar = readBoundedEntryFile(join(entryDir, CATALOG_SIDECAR_FILENAME), entriesDir, entryDir, MAX_SIDECAR_BYTES)
  } catch {
    return reject('subject', '$.subject', '无法读取该条目的 canonical sidecar')
  }
  if (sidecar.tooLarge) return reject('subject', '$.subject', '与实测记录绑定的 canonical sidecar 原始字节数不得超过 256 KiB')
  if (!sidecar.bytes) return reject('subject', '$.subject', '实测记录需要普通文件形式的 canonical sidecar')
  const { value: catalog, issue: sidecarIssue } = parseStrictJson(sidecar.bytes)
  if (sidecarIssue) return reject('subject', '$.subject', 'canonical sidecar ' + sidecarIssue[1])
  canonicalSidecar = catalog
  if (validateJsonSchema(catalog, check.sidecar).length > 0) {
    return reject('subject', '$.subject', '实测记录需要有效的 canonical sidecar')
  }
  const bindingIssue = subjectIssue(value.subject, entryDir, manifest, catalog)
  if (bindingIssue) return reject('subject', ...bindingIssue)

  const ids = new Set()
  for (const [index, sample] of value.samples.entries()) {
    const path = '$.samples[' + index + ']'
    if (ids.has(sample.id)) return reject('sample-id', path + '.id', '同一实测记录文件的样本 ID 必须唯一')
    ids.add(sample.id)
    const date = new Date(sample.recordedDate + 'T00:00:00.000Z')
    if (Number.isNaN(+date) || date.toISOString().slice(0, 10) !== sample.recordedDate) {
      return reject('date', path + '.recordedDate', '实测记录日期必须是真实的 YYYY-MM-DD 日历日期')
    }
    const issue = sequenceIssue(sample.events)
    if (issue) return reject('sequence', path + '.events' + issue[0], issue[1])
  }
  return { diagnostics: [], canonicalSidecar }
}
