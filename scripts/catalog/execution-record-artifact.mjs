// Publication evidence only. Verify the declared launch selectors, not installed bytes.
const SHA256 = /^[a-f0-9]{64}$/iu
const GIT_COMMIT = /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/iu
const CONTENT_DIGEST = /^sha256:[a-f0-9]{64}$/iu
const NPM_NAME = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/u
const NPM_VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u
const NPM_OPTIONS = new Set(['-y', '--yes', '--ignore-scripts', '--registry=https://registry.npmjs.org', '--registry=https://registry.npmjs.org/'])
const PYPI_NAME = /^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/iu
const PYPI_VERSION = /^(?:\d+!)?\d+(?:\.\d+)*(?:(?:a|b|rc)\d+)?(?:\.post\d+)?(?:\.dev\d+)?(?:\+[a-z\d]+(?:\.[a-z\d]+)*)?$/iu
const PYPI_PROJECT = /^https:\/\/pypi\.org\/project\/([^/]+)\/?$/u
const WHEEL_REQUIREMENT = /^([A-Za-z0-9._-]+) @ (https:\/\/[^\s]+)$/u
const WHEEL_FILENAME = /^([A-Za-z0-9_.]+)-([A-Za-z0-9_.!+]+)(?:-\d[A-Za-z0-9_]*)?-[A-Za-z0-9_.]+-[A-Za-z0-9_.]+-[A-Za-z0-9_.]+\.whl$/u

function npmVersionIsExact(version) {
  const match = NPM_VERSION.exec(version)
  if (!match || !match.slice(1, 4).every((part) => Number.isSafeInteger(Number(part)))) return false
  return !match[4]?.split('.').some((part) => /^0\d+$/u.test(part))
}

function matchesNpx(args, name, version) {
  // npx options precede the executable/package selector. A matching argument
  // after another command, or behind an unsupported option, proves no pin.
  const index = args.findIndex((arg) => !NPM_OPTIONS.has(arg))
  return index >= 0 && args[index] === name + '@' + version
}

function normalizePyPiName(name) {
  return name.toLowerCase().replace(/[-_.]+/gu, '-')
}

function matchesPyPiName(candidate, name) {
  return PYPI_NAME.test(candidate ?? '') && normalizePyPiName(candidate) === name
}

function matchesPyPiRequirement(requirement, name, version) {
  const parts = requirement?.split('==')
  return parts?.length === 2 && matchesPyPiName(parts[0], name) && parts[1] === version
}

function pinnedWheel(requirement) {
  const match = WHEEL_REQUIREMENT.exec(requirement ?? '')
  if (!match || !PYPI_NAME.test(match[1])) return null
  let url
  try {
    url = new URL(match[2])
  } catch {
    return null
  }
  if (url.href !== match[2] || url.origin !== 'https://files.pythonhosted.org' || url.username || url.password ||
      url.search || !url.pathname.startsWith('/packages/')) return null
  const sum = /^#sha256=([a-f0-9]{64})$/iu.exec(url.hash)
  const wheel = WHEEL_FILENAME.exec(url.pathname.split('/').at(-1))
  const name = normalizePyPiName(match[1])
  if (!sum || !wheel || !matchesPyPiName(wheel[1], name) || !PYPI_VERSION.test(wheel[2])) return null
  return { name, version: wheel[2], sha256: sum[1].toLowerCase() }
}

function matchesUvx(args, name, version, sha256) {
  if (matchesPyPiRequirement(args[0], name, version)) return true
  if (args[0] !== '--from') return false
  if (!matchesPyPiRequirement(args[1], name, version)) {
    const wheel = pinnedWheel(args[1])
    if (wheel?.name !== name || wheel.version !== version || wheel.sha256 !== sha256) return false
  }

  // The AWS launcher also selects an auxiliary hash-pinned wheel. Do not let
  // --with introduce a second selector for the primary package.
  const wheels = new Set([name])
  let index = 2
  while (args[index] === '--with') {
    const wheel = pinnedWheel(args[index + 1])
    if (!wheel || wheels.has(wheel.name)) return false
    wheels.add(wheel.name)
    index += 2
  }
  return matchesPyPiName(args[index], name)
}

function fixedPackage(content, manifest) {
  const { install, connection, version } = manifest
  const name = install?.packageName
  const command = install?.method
  if (content.ref !== version || typeof name !== 'string' || connection?.transport !== 'stdio' ||
      ![install, connection].every((config) => config?.command === command &&
        Array.isArray(config.args) && config.args.every((arg) => typeof arg === 'string'))) return false

  if (command === 'npx') {
    const source = 'https://www.npmjs.com/package/' + name
    return NPM_NAME.test(name) && npmVersionIsExact(version) &&
      content.url?.replace(/\/$/u, '') === source &&
      [install, connection].every(({ args }) => matchesNpx(args, name, version))
  }
  if (command === 'uvx' && PYPI_NAME.test(name) && PYPI_VERSION.test(version)) {
    const normalized = normalizePyPiName(name)
    const project = PYPI_PROJECT.exec(content.url ?? '')?.[1]
    return matchesPyPiName(project, normalized) &&
      [install, connection].every(({ args }) => matchesUvx(args, normalized, version, content.sha256.toLowerCase()))
  }
  return false
}

export function hasFixedExecutionRecordArtifact(content, manifest) {
  if (typeof content?.ref !== 'string' || typeof content.sha256 !== 'string' || !SHA256.test(content.sha256)) return false
  if (content.kind === 'git') return GIT_COMMIT.test(content.ref)
  if (content.kind === 'container') return CONTENT_DIGEST.test(content.ref)
  if (content.kind === 'package') return fixedPackage(content, manifest)
  return false
}
