import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { EXECUTION_RECORDS_FILENAME, executionRecordIndexInvocation, validateEntryExecutionRecords } from './execution-records.mjs'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const entryId = 'fixture-only-mcp'
const version = '1.2.3'
const digest = 'ab'.repeat(32)
const excerpt = (text) => ({ state: 'selected', text })
const omitted = { state: 'omitted' }

const writeJson = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))

function fixtureManifest() {
  return {
    id: entryId, type: 'mcp', name: 'Synthetic MCP fixture', version,
    description: 'Fixture only', author: 'Fixture', tags: ['fixture'], icon: 'terminal',
    platformSupport: ['linux'], capabilities: ['read'], toolCount: 1,
    install: { method: 'npx', packageName: 'fixture-only-mcp', command: 'npx', args: ['-y', 'fixture-only-mcp@1.2.3'] },
    connection: { transport: 'stdio', command: 'npx', args: ['-y', 'fixture-only-mcp@1.2.3'] },
  }
}

function fixtureSidecar() {
  return {
    schemaVersion: 1,
    identity: { kind: 'service', id: entryId },
    presentation: {
      defaultLocale: 'zh-CN',
      i18n: { 'zh-CN': { name: 'Synthetic MCP fixture', summary: 'Fixture only' } },
      tags: ['fixture'],
    },
    release: { state: 'known', version, versionScheme: 'semver' },
    timestamps: {
      catalogUpdatedAt: { state: 'unknown' }, releasePublishedAt: { state: 'unknown' },
      reviewedAt: { state: 'unknown' }, upstreamObservedAt: { state: 'unknown' },
    },
    provenance: { content: { kind: 'package', url: 'https://www.npmjs.com/package/' + entryId, ref: version, sha256: digest } },
    governance: { availability: 'listing-only', license: { state: 'unknown' }, redistribution: 'verify-package-terms' },
    compatibility: { platforms: { state: 'known', values: ['linux'] } },
    spec: { kind: 'service', protocol: 'mcp', capabilities: ['read'], toolCount: 1 },
  }
}

function fixtureRecord() {
  return {
    schemaVersion: 1,
    subject: { entryId, protocol: 'mcp', releaseVersion: version, contentRef: version, contentSha256: digest },
    samples: [{
      id: 'fixture-only', title: '合成测试，不是实测', locale: 'zh-Hans-CN', recordedDate: '2024-02-29',
      environment: { platform: 'linux', clientVersion: '0.0.0-test', transport: 'stdio' },
      events: [
        { type: 'user', body: excerpt('Fixture request') },
        { type: 'tool_call', call: 1, name: 'fixture.echo', input: { ...omitted } },
        { type: 'tool_result', call: 1, dispatch: 'responded', outcome: 'reported_success', output: excerpt('Fixture reply') },
        { type: 'assistant', body: excerpt('Fixture answer') },
      ],
    }],
  }
}

function fixture(t, { legacy = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'registry-execution-records-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  cpSync(join(repoRoot, 'schemas'), join(root, 'schemas'), { recursive: true })
  cpSync(join(repoRoot, 'SCHEMA_VERSION'), join(root, 'SCHEMA_VERSION'))
  const registry = readJson(join(repoRoot, 'manifest.json'))
  registry.stats = { totalEntries: 1, dockerApps: 0, mcpServices: 1, httpApis: 0, externalIntegrations: 0 }
  registry.catalogMetadata.required = !legacy
  writeJson(join(root, 'manifest.json'), registry)
  const entryDir = join(root, 'entries', entryId)
  mkdirSync(entryDir, { recursive: true })
  const manifest = fixtureManifest()
  const manifestPath = join(entryDir, 'manifest.json')
  writeJson(manifestPath, manifest)
  const sidecarPath = join(entryDir, 'catalog-metadata.v1.json')
  if (!legacy) writeJson(sidecarPath, fixtureSidecar())
  return { root, entryDir, manifest, manifestPath, sidecarPath, recordPath: join(entryDir, EXECUTION_RECORDS_FILENAME) }
}

const validators = [
  { name: 'legacy CLI', path: join(repoRoot, 'scripts/validate-registry.mjs'), args: [] },
  { name: 'catalog CLI', path: join(repoRoot, 'scripts/catalog/validate-registry.mjs'), args: ['--json'] },
]

function validateWithBoth(root, expectedCode) {
  return validators.map(({ name, path, args }) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [path, '--root', root, ...args], { encoding: 'utf8' })
    assert.equal(status, expectedCode ? 1 : 0, name + '\n' + stdout + '\n' + stderr)
    if (expectedCode) assert.ok((stdout + stderr).includes(expectedCode), name + '\n' + stdout + '\n' + stderr)
    return name === 'catalog CLI' ? JSON.parse(stdout) : stdout.trim()
  })
}

function assertRecord(f, code) {
  const { diagnostics: errors } = validateEntryExecutionRecords(f.root, f.entryDir, f.manifest)
  assert.deepEqual(errors.map((item) => item.code), code ? ['execution-records-' + code] : [], JSON.stringify(errors))
  return errors
}

test('both CLIs preserve legacy fallback when no execution record or sidecar exists', (t) => {
  const f = fixture(t, { legacy: true })
  const [legacy, catalog] = validateWithBoth(f.root)
  assert.match(legacy, /1 entries .*1 MCP/u)
  assert.equal(catalog.counts.legacyOnly, 1)
  assert.equal(catalog.warnings[0]?.code, 'missing-sidecar')
})

test('both CLIs accept a synthetic record without changing root bytes or entry statistics', (t) => {
  const f = fixture(t)
  const rootBytes = readFileSync(join(f.root, 'manifest.json'))
  const before = validateWithBoth(f.root)
  writeJson(f.recordPath, fixtureRecord())
  const after = validateWithBoth(f.root)
  assert.deepEqual(after, before)
  assert.deepEqual(readFileSync(join(f.root, 'manifest.json')), rootBytes)
})

test('only a recorded entry requires an unambiguous parent manifest within 512 KiB', (t) => {
  const f = fixture(t)
  const json = JSON.stringify(f.manifest)
  const duplicate = '{"vers\\u0069on":"0.0.0",' + json.slice(1)
  writeFileSync(f.manifestPath, duplicate)
  validateWithBoth(f.root)
  writeJson(f.recordPath, fixtureRecord())
  validateWithBoth(f.root, 'execution-records-subject')
  writeFileSync(f.manifestPath, json.padEnd(512 * 1024))
  validateWithBoth(f.root)
  writeFileSync(f.manifestPath, json.padEnd(512 * 1024 + 1))
  validateWithBoth(f.root, 'execution-records-subject')
})

test('an upgrade requires a new record and updated selectors on both launch configurations', (t) => {
  const f = fixture(t)
  const stale = fixtureRecord()
  writeJson(f.recordPath, stale)
  f.manifest.version = '1.2.4'
  writeJson(f.manifestPath, f.manifest)
  const canonical = fixtureSidecar()
  canonical.release.version = '1.2.4'
  canonical.provenance.content.ref = '1.2.4'
  canonical.provenance.content.sha256 = 'cd'.repeat(32)
  writeJson(f.sidecarPath, canonical)
  validateWithBoth(f.root, 'execution-records-subject')
  assert.deepEqual(readJson(f.recordPath), stale)
  rmSync(f.recordPath)
  validateWithBoth(f.root)
  Object.assign(stale.subject, { releaseVersion: '1.2.4', contentRef: '1.2.4', contentSha256: 'cd'.repeat(32) })
  writeJson(f.recordPath, stale)
  validateWithBoth(f.root, 'execution-records-subject')
  f.manifest.install.args[1] = entryId + '@1.2.4'
  writeJson(f.manifestPath, f.manifest)
  assertRecord(f, 'subject')
  f.manifest.connection.args[1] = entryId + '@1.2.4'
  writeJson(f.manifestPath, f.manifest)
  validateWithBoth(f.root)
})

test('both CLIs preserve terminal results without fabricating an assistant message', (t) => {
  const f = fixture(t)
  const r = fixtureRecord()
  const [user, call] = r.samples[0].events
  const blocked = { type: 'tool_result', call: 1, dispatch: 'blocked', outcome: 'not_run', output: omitted }
  const unconfirmed = { type: 'tool_result', call: 1, dispatch: 'unconfirmed', outcome: 'unknown', output: omitted }
  const rejected = { type: 'tool_approval', call: 1, decision: 'rejected' }
  r.samples = [
    { ...r.samples[0], id: 'rejected', events: [user, call, rejected, blocked] },
    { ...r.samples[0], id: 'blocked', events: [user, call, blocked] },
    { ...r.samples[0], id: 'stopped', events: [user, call, unconfirmed] },
  ]
  writeJson(f.recordPath, r)
  validateWithBoth(f.root)
})

test('one sample supports concurrent calls, rejected and unconfirmed calls, multiple turns, and observed-text states', (t) => {
  const f = fixture(t)
  const r = fixtureRecord()
  const first = r.samples[0]
  first.events = [
    { type: 'user', body: excerpt('Fixture\n\t公开选择') },
    { type: 'tool_call', call: 1, name: 'fixture.echo', input: { state: 'redacted-truncated', text: '[fixture]' } },
    { type: 'tool_call', call: 2, name: 'fixture.second', input: excerpt('fixture') },
    { type: 'tool_approval', call: 2, decision: 'rejected' },
    { type: 'tool_approval', call: 1, decision: 'approved' },
    { type: 'tool_result', call: 1, dispatch: 'responded', outcome: 'reported_error', output: { state: 'truncated', text: 'fixture response' } },
    { type: 'tool_result', call: 2, dispatch: 'blocked', outcome: 'not_run', output: omitted },
    { type: 'assistant', body: excerpt('Fixture answer') },
    { type: 'user', body: { state: 'redacted', text: '[fixture]' } },
    { type: 'tool_call', call: 3, name: 'fixture.third', input: omitted },
    { type: 'tool_result', call: 3, dispatch: 'unconfirmed', outcome: 'unknown', output: omitted },
    { type: 'assistant', body: excerpt('Fixture status only') },
  ]
  r.samples.push({ ...fixtureRecord().samples[0], id: 'second-fixture' }, { ...fixtureRecord().samples[0], id: 'third-fixture' })
  const sidecar = fixtureSidecar()
  sidecar.provenance.content.sha256 = digest.toUpperCase()
  writeJson(f.sidecarPath, sidecar)
  writeJson(f.recordPath, r)
  assertRecord(f)
})

test('checks the 64 KiB original byte limit and counts Unicode text by code point', (t) => {
  const f = fixture(t)
  const r = fixtureRecord()
  r.samples[0].events[0].body.text = '😀'.repeat(4096)
  const valid = Buffer.from(JSON.stringify(r))
  const whitespace = Buffer.alloc(64 * 1024 - valid.length, 0x20)
  writeFileSync(f.recordPath, Buffer.concat([valid, whitespace]))
  assertRecord(f)
  writeFileSync(f.recordPath, Buffer.concat([valid, whitespace, Buffer.from(' ')]))
  assertRecord(f, 'size')
  r.samples[0].events[0].body.text += '😀'
  writeJson(f.recordPath, r)
  assertRecord(f, 'schema')
})

test('rejects symlinks including dangling links, directories, and Git LFS pointers', (t) => {
  const f = fixture(t)
  if (process.platform !== 'win32') {
    const ordinary = join(f.root, 'fixture-data.json')
    writeJson(ordinary, fixtureRecord())
    symlinkSync(ordinary, f.recordPath)
    assertRecord(f, 'file-type')
    rmSync(f.recordPath)
    rmSync(ordinary)
    symlinkSync(ordinary, f.recordPath)
    assertRecord(f, 'file-type')
    rmSync(f.recordPath)
  }
  mkdirSync(f.recordPath)
  assertRecord(f, 'file-type')
  rmSync(f.recordPath, { recursive: true })
  writeFileSync(f.recordPath, 'version https://git-lfs.github.com/spec/v1\noid sha256:' + digest + '\nsize 2048\n')
  assertRecord(f, 'file-type')
})

test('both CLIs reject an indexed gitlink even with no mounted file and reject tracked misplaced records', (t) => {
  const f = fixture(t)
  const git = (...args) => {
    const result = spawnSync('git', args, { cwd: f.root, encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
  }
  git('init', '-q')
  git('update-index', '--add', '--cacheinfo', '160000,' + '1'.repeat(40) + ',entries/' + entryId + '/' + EXECUTION_RECORDS_FILENAME)
  validateWithBoth(f.root, 'execution-records-file-type')
  git('update-index', '--force-remove', '--', 'entries/' + entryId + '/' + EXECUTION_RECORDS_FILENAME)
  const misplaced = join(f.root, 'elsewhere')
  mkdirSync(misplaced)
  writeJson(join(misplaced, EXECUTION_RECORDS_FILENAME), fixtureRecord())
  git('add', '--', 'elsewhere')
  validateWithBoth(f.root, 'execution-records-location')
})

test('the index subprocess disables fsmonitor and locks and drops inherited Git overrides without running a fixture', () => {
  const environment = {
    PATH: 'fixture-path',
    LANG: 'C',
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'core.fsmonitor',
    GIT_CONFIG_VALUE_0: 'fixture-not-executed',
    GIT_CONFIG_PARAMETERS: 'fixture-config',
    GIT_CONFIG_GLOBAL: 'fixture-global',
    GIT_OPTIONAL_LOCKS: '1',
    GIT_DIR: 'fixture-git-dir',
    GIT_INDEX_FILE: 'fixture-index',
    git_work_tree: 'fixture-work-tree',
  }
  const { args, options } = executionRecordIndexInvocation(repoRoot, environment)
  assert.deepEqual(args.slice(0, 4), ['--no-optional-locks', '-c', 'core.fsmonitor=', 'ls-files'])
  assert.equal(options.cwd, repoRoot)
  assert.deepEqual(options.env, { PATH: 'fixture-path', LANG: 'C' })
  assert.equal(environment.GIT_CONFIG_COUNT, '1')
})

test('both CLIs cap only the record-bound sidecar and retain the ordinary large-sidecar path', (t) => {
  const f = fixture(t)
  const sidecar = Buffer.from(JSON.stringify(fixtureSidecar()))
  const atLimit = Buffer.concat([sidecar, Buffer.alloc(256 * 1024 - sidecar.length, 0x20)])
  writeJson(f.recordPath, fixtureRecord())
  writeFileSync(f.sidecarPath, atLimit)
  assertRecord(f)
  writeFileSync(f.sidecarPath, Buffer.concat([atLimit, Buffer.from(' ')]))
  assert.match(assertRecord(f, 'subject')[0].message, /256 KiB/u)
  validateWithBoth(f.root, 'execution-records-subject')
  rmSync(f.recordPath)
  validateWithBoth(f.root)
})

test('rejects ambiguous or nonregular record-bound sidecars without echoing their content', (t) => {
  const f = fixture(t)
  writeJson(f.recordPath, fixtureRecord())
  const valid = JSON.stringify(fixtureSidecar())
  const prefixed = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(valid)])
  const invalidUtf8 = Buffer.concat([Buffer.from(valid.slice(0, -1)), Buffer.from([0xc0, 0xaf])])
  const duplicate = '{"schema\\u0056ersion":1,' + valid.slice(1)
  for (const data of [prefixed, invalidUtf8, duplicate, '{ "SYNTHETIC-SIDECAR-NEVER-REPORT":']) {
    writeFileSync(f.sidecarPath, data)
    assert.doesNotMatch(JSON.stringify(assertRecord(f, 'subject')), /SYNTHETIC-SIDECAR-NEVER-REPORT/u)
  }
  rmSync(f.sidecarPath)
  if (process.platform !== 'win32') {
    const elsewhere = join(f.root, 'sidecar-fixture.json')
    writeFileSync(elsewhere, valid)
    symlinkSync(elsewhere, f.sidecarPath)
    assertRecord(f, 'subject')
    rmSync(f.sidecarPath)
  }
  mkdirSync(f.sidecarPath)
  assertRecord(f, 'subject')
})

test('rejects malformed bytes, BOM, equivalent duplicate keys, surrogate fragments and C0/C1 controls', (t) => {
  const f = fixture(t)
  const valid = JSON.stringify(fixtureRecord())
  const cases = [
    [Buffer.concat([Buffer.from(valid.slice(0, -1)), Buffer.from([0xc0, 0xaf]), Buffer.from('}')]), 'encoding'],
    [Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(valid)]), 'encoding'],
    ['{"schemaVersion":1,"schemaVersion":1,' + valid.slice(1), 'json'],
    ['{"schema\\u0056ersion":1,' + valid.slice(1), 'json'],
    [valid.replace('"call":1', '"ca\\u006cl":1,"call":1'), 'json'],
    [valid.replace('Fixture request', '\\uD834'), 'json'],
    [valid.replace('Fixture request', '\\udf06'), 'json'],
    [valid.replace('Fixture request', '\\u001b'), 'json'],
    [valid.replace('Fixture request', '\\u007f'), 'json'],
    [valid.replace('Fixture request', '\\u0085'), 'json'],
    [valid.replace('Fixture request', '\\r'), 'json'],
    [valid.replace('0.0.0-test', '0.0.0\\t-test'), 'schema'],
    ['{\n"syntax": "SYNTHETIC-RAW-NEVER-REPORT"', 'json'],
  ]
  for (const [value, code] of cases) {
    writeFileSync(f.recordPath, value)
    assert.doesNotMatch(JSON.stringify(assertRecord(f, code)), /SYNTHETIC-RAW-NEVER-REPORT/u)
  }
})

test('binds the entry, MCP type, known release, fixed ref and canonical digest', (t) => {
  const f = fixture(t)
  const changes = [
    [(r) => { r.subject.entryId = 'different-mcp' }, 'subject'],
    [(r) => { r.subject.protocol = 'http' }, 'schema'],
    [(r) => { r.subject.releaseVersion = '1.2.4' }, 'subject'],
    [(r) => { r.subject.contentRef = 'v1.2.3' }, 'subject'],
    [(r) => { r.subject.contentSha256 = '0'.repeat(64) }, 'subject'],
    [(r) => { r.subject.contentSha256 = digest.toUpperCase() }, 'schema'],
    [(_r, c) => { c.identity.id = 'different-mcp' }, 'subject'],
    [(_r, c) => { c.spec.protocol = 'http'; c.spec.authType = 'unknown' }, 'subject'],
    [(_r, c) => { c.release = { state: 'unknown' } }, 'subject'],
    [(_r, c) => { delete c.provenance.content.ref }, 'subject'],
    [(_r, c) => { delete c.provenance.content.sha256 }, 'subject'],
    [(_r, c) => { c.provenance.content.url = 'not-a-uri' }, 'subject'],
    [(_r, _c, m) => { m.type = 'http-api' }, 'subject'],
    [(r, c) => { c.provenance.content.ref = r.subject.contentRef = 'latest' }, 'subject'],
    [(r, c) => { c.provenance.content.ref = r.subject.contentRef = '^1.2.3' }, 'subject'],
    [(r, c) => { c.provenance.content.ref = r.subject.contentRef = '1.2' }, 'subject'],
  ]
  for (const [change, code] of changes) {
    const r = fixtureRecord()
    const c = fixtureSidecar()
    Object.assign(f.manifest, fixtureManifest())
    change(r, c, f.manifest)
    writeJson(f.manifestPath, f.manifest)
    writeJson(f.recordPath, r)
    writeJson(f.sidecarPath, c)
    assertRecord(f, code)
  }
  writeJson(f.recordPath, fixtureRecord())
  rmSync(f.sidecarPath)
  assertRecord(f, 'subject')
  writeJson(f.sidecarPath, fixtureSidecar())
  const elsewhere = join(f.root, 'entries', 'wrong-parent')
  renameSync(f.entryDir, elsewhere)
  validateWithBoth(f.root, 'execution-records-subject')
})

test('a full Git ref or image digest cannot relabel otherwise valid npx record evidence', (t) => {
  const f = fixture(t)
  writeJson(f.recordPath, fixtureRecord())
  assertRecord(f)
  for (const [kind, ref] of [['git', 'a'.repeat(40)], ['container', 'sha256:' + digest]]) {
    const record = fixtureRecord()
    const sidecar = fixtureSidecar()
    Object.assign(sidecar.provenance.content, { kind, ref })
    record.subject.contentRef = ref
    writeJson(f.recordPath, record)
    writeJson(f.sidecarPath, sidecar)
    assert.match(assertRecord(f, 'subject')[0].message, /只支持包类型 MCP/u)
  }
})

test('fixed non-package launch forms retain their catalog validation without a V1 record', (t) => {
  const f = fixture(t)
  const commit = 'd'.repeat(40)
  const image = 'sha256:' + digest
  const source = 'https://example.invalid/fixture'
  const cases = [
    { kind: 'git', ref: commit, url: source + '.git', method: 'uvx',
      args: ['--from', 'git+' + source + '.git@' + commit, entryId] },
    { kind: 'container', ref: image, url: source, method: 'docker',
      args: ['run', '-i', '--rm', 'registry.example.invalid/fixture@' + image] },
    ...['release', 'web', 'zip'].map((kind) => {
      const url = source + '/releases/' + version + '/fixed.zip'
      return { kind, ref: version, url, method: 'binary', args: ['--artifact', url, '--sha256', digest] }
    }),
  ]
  for (const { kind, ref, url, method, args } of cases) {
    const sidecar = fixtureSidecar()
    sidecar.provenance.content = { kind, ref, url, sha256: digest }
    writeJson(f.sidecarPath, sidecar)
    f.manifest.install = { method, command: method, args }
    f.manifest.connection = { transport: 'stdio', command: method, args }
    writeJson(f.manifestPath, f.manifest)
    const record = fixtureRecord()
    record.subject.contentRef = ref
    const withoutRecord = validateWithBoth(f.root)
    writeJson(f.recordPath, record)
    validateWithBoth(f.root, 'execution-records-subject')
    rmSync(f.recordPath)
    assert.deepEqual(validateWithBoth(f.root), withoutRecord)
  }
})

function writePackageFixture(f, method, name, release, installArgs, connectionArgs = installArgs, ref = release) {
  f.manifest.version = release
  f.manifest.install = { method, command: method, packageName: name, args: installArgs }
  f.manifest.connection = { transport: 'stdio', command: method, args: connectionArgs }
  writeJson(f.manifestPath, f.manifest)
  const sidecar = fixtureSidecar()
  sidecar.release = { state: 'known', version: release, versionScheme: 'opaque' }
  sidecar.provenance.content.ref = ref
  sidecar.provenance.content.url = method === 'npx' ? 'https://www.npmjs.com/package/' + name : 'https://pypi.org/project/' + name + '/'
  writeJson(f.sidecarPath, sidecar)
  const record = fixtureRecord()
  Object.assign(record.subject, { releaseVersion: release, contentRef: ref })
  writeJson(f.recordPath, record)
}

test('npm publication requires the real npx selector to match both canonical package and exact version', (t) => {
  const f = fixture(t)
  for (const name of ['@fixture/stdio-mcp', '12306-fixture-mcp']) {
    const pin = name + '@1.2.3'
    const args = ['--yes', '--ignore-scripts', '--registry=https://registry.npmjs.org/', pin, '--transport', 'stdio']
    writePackageFixture(f, 'npx', name, '1.2.3', args)
    assertRecord(f)
  }
  const name = '@fixture/stdio-mcp'
  for (const alias of ['production', 'lts', '1.2.3-01', '1.2.x', '9007199254740992.0.0']) {
    writePackageFixture(f, 'npx', name, alias, ['-y', name + '@' + alias])
    assertRecord(f, 'subject')
  }
  const pin = name + '@1.2.3'
  for (const otherArgs of [
    ['-y', name + '@1.2.2'],
    ['-y', name],
    ['-y'],
    ['-y', 'other-fixture@1.2.3'],
    ['-y', 'other-fixture@1.2.3', pin],
    ['--package', pin, 'other-fixture'],
    ['--registry=https://example.invalid/', pin],
  ]) {
    writePackageFixture(f, 'npx', name, '1.2.3', ['-y', pin], otherArgs)
    assertRecord(f, 'subject')
    writePackageFixture(f, 'npx', name, '1.2.3', otherArgs, ['-y', pin])
    assertRecord(f, 'subject')
  }
  writePackageFixture(f, 'npx', name, '1.2.3', ['-y', name + '@1.2.4'], undefined, '1.2.4')
  assertRecord(f, 'subject')
  writePackageFixture(f, 'npx', name, '1.2.3', ['-y', pin])
  f.manifest.connection.command = 'fixture-wrapper'
  writeJson(f.manifestPath, f.manifest)
  assertRecord(f, 'subject')
  writePackageFixture(f, 'npx', name, '1.2.3', ['-y', pin])
  const sidecar = readJson(f.sidecarPath)
  sidecar.provenance.content.url = 'https://www.npmjs.com/package/some-other-package'
  writeJson(f.sidecarPath, sidecar)
  assertRecord(f, 'subject')
})

test('PyPI publication recognizes exact uvx requirements and the hash-pinned wheel launch form', (t) => {
  const f = fixture(t)
  const name = 'fixture-python-mcp'
  const pin = name + '==1.2.3'
  writePackageFixture(f, 'uvx', name, '1.2.3', ['--from', pin, name], [pin, 'stdio'])
  assertRecord(f)

  const url = 'https://files.pythonhosted.org/packages/aa/bb/'
  const file = 'fixture_python_mcp-1.2.3-py3-none-any.whl'
  const wheel = name + ' @ ' + url + file + '#sha256=' + digest
  const auxiliary = 'fixture-dep @ ' + url + 'fixture_dep-1.2.3-py3-none-any.whl#sha256=' + '2'.repeat(64)
  const awsStyle = ['--from', wheel, '--with', auxiliary, name, '--read-only']
  writePackageFixture(f, 'uvx', name, '1.2.3', awsStyle)
  assertRecord(f)

  for (const alternate of [
    [name],
    ['--from', name + '>=1.2.3', name],
    ['--from', 'other-fixture==1.2.3', name, pin],
    ['--with', pin, 'other-fixture'],
    ['--from', pin, 'other-fixture'],
    ['--from', name + ' @ https://[', name],
    ['--from', name + ' @ ' + url + file, name],
    ['--from', wheel.replace(digest, 'cd'.repeat(32)), name],
    ['--from', wheel.replace('1.2.3-py3', '1.2.4-py3'), name],
    ['--from', wheel.replace('fixture_python_mcp-1', 'other_fixture-1'), name],
    ['--from', wheel.replace('files.pythonhosted.org', 'example.invalid'), name],
    ['--from', wheel, '--with', wheel, name],
  ]) {
    writePackageFixture(f, 'uvx', name, '1.2.3', awsStyle, alternate)
    assertRecord(f, 'subject')
  }
})

test('schema closes every object and bounds samples, text, event array and metadata', (t) => {
  const f = fixture(t)
  const changes = [
    (r) => { r.verified = true },
    (r) => { r.subject.sourceId = 'fixture-source' },
    (r) => { r.subject.catalogCommit = '0'.repeat(40) },
    (r, s) => { s.environment.accountId = 'fixture-account' },
    (r, s) => { s.attachment = 'https://example.invalid/attachment' },
    (r, s) => { s.events[2].url = 'https://example.invalid/receipt' },
    (r, s) => { s.events[0].body.rawPrompt = 'fixture only' },
    (r, s) => { s.events[1].input.text = 'omitted cannot carry text' },
    (r, s) => { s.events[0].body = omitted },
    (r, s) => { s.events[3].body = omitted },
    (r, s) => { s.id = '-fixture' },
    (r, s) => { s.id = 'f'.repeat(65) },
    (r, s) => { s.title = 'a'.repeat(121) },
    (r, s) => { s.locale = 'zh_CN' },
    (r, s) => { s.environment.platform = 'web' },
    (r, s) => { s.environment.transport = 'socket' },
    (r, s) => { s.environment.clientVersion = '1'.repeat(81) },
    (r, s) => { s.events[1].name = 'tool/forbidden' },
    (r, s) => { s.events[1].name = 'x'.repeat(129) },
    (r, s) => { s.events[1].call = 25 },
    (r, s) => { s.events.splice(2) },
    (r, s) => { s.events.push(...Array(21).fill(s.events.at(-1))) },
    (r, s) => { r.samples = Array(4).fill(s) },
    (r) => { r.samples = [] },
    (_r, s) => { s.events[2].outcome = 'not_run' },
    (_r, s) => { Object.assign(s.events[2], { dispatch: 'blocked', outcome: 'not_run' }) },
    (_r, s) => { Object.assign(s.events[2], { dispatch: 'unconfirmed', outcome: 'reported_error', output: omitted }) },
  ]
  for (const change of changes) {
    const r = fixtureRecord()
    change(r, r.samples[0])
    writeJson(f.recordPath, r)
    assertRecord(f, 'schema')
  }
  const invalidDate = fixtureRecord()
  invalidDate.samples[0].recordedDate = '2025-02-29'
  writeJson(f.recordPath, invalidDate)
  assertRecord(f, 'date')
  const repeated = fixtureRecord()
  repeated.samples.push(repeated.samples[0])
  writeJson(f.recordPath, repeated)
  assertRecord(f, 'sample-id')
})

test('requires chronological, contiguous call, approval and result pairs', (t) => {
  const f = fixture(t)
  const approval = { type: 'tool_approval', call: 1, decision: 'approved' }
  const cases = [
    (e) => { [e[0], e[1]] = [e[1], e[0]] },
    (e) => { [e[1], e[3]] = [e[3], e[1]] },
    (e) => { e.splice(1, 2, e[0], e[3]) },
    (e) => { e[1].call = 2 },
    (e) => { e.splice(2, 0, e[1]) },
    (e) => { e.splice(2, 0, { ...approval, call: 2 }) },
    (e) => { e.splice(2, 0, approval, approval) },
    (e) => { e.splice(3, 0, approval) },
    (e) => { e.splice(3, 0, e[2]) },
    (e) => { e.splice(2, 0, e[0]) },
    (e) => { e.splice(2, 1, e[3]) },
    (e) => { e[2].call = 2 },
    (e) => { e.splice(2, 0, { ...e[1], call: 2 }); e.pop() },
    (e) => { e.splice(2, 0, { ...approval, decision: 'rejected' }) },
  ]
  for (const change of cases) {
    const r = fixtureRecord()
    change(r.samples[0].events)
    writeJson(f.recordPath, r)
    assertRecord(f, 'sequence')
  }
  validateWithBoth(f.root, 'execution-records-sequence')
})
