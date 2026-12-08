import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { parse } from 'vue/compiler-sfc'

const root = fileURLToPath(new URL('../src/', import.meta.url))
const graph = new Map()
const localFiles = new Set()
const errors = new Set()
const slash = file => file.split(path.sep).join('/')
const name = file => slash(path.relative(root, file))

function scan(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = path.join(folder, entry.name)
    if (entry.isDirectory()) {
      scan(file)
    } else {
      localFiles.add(name(file))
      if (/\.(ts|tsx|vue)$/.test(file)) graph.set(name(file), new Set())
    }
  }
}

function resolve(from, specifier) {
  const base = specifier.startsWith('@/')
    ? path.join(root, specifier.slice(2))
    : path.resolve(path.dirname(path.join(root, from)), specifier)
  for (const candidate of [
    base,
    ...['.ts', '.tsx', '.vue', '.css', '.json'].map(ext => base + ext),
    path.join(base, 'index.ts'),
  ]) {
    if (localFiles.has(name(candidate))) return name(candidate)
  }
}

function checkImport(from, specifier) {
  if (!specifier.startsWith('.') && !specifier.startsWith('@/')) return
  const to = resolve(from, specifier)
  if (!to) {
    errors.add(`${from}: unresolved import ${specifier}`)
    return
  }
  if (graph.has(to)) graph.get(from).add(to)

  const source = /^features\/([^/]+)\//.exec(from)?.[1]
  const target = /^features\/([^/]+)\//.exec(to)?.[1]

  if (target && /^(ui|shared|api|composables|types)\//.test(from)) {
    errors.add(`${from}: shared code imports ${to}`)
  } else if (target && source !== target && to !== `features/${target}/index.ts`) {
    if (!(
      from.startsWith('router/') && /^features\/[^/]+\/(views\/.*\.vue|routes\.ts)$/.test(to)
    )) {
      errors.add(`${from}: deep import of ${to}`)
    }
  } else if (target && source === target && to === `features/${target}/index.ts`) {
    errors.add(`${from}: internal import through ${to}`)
  }
  if (
    source &&
    /^features\/[^/]+\/(api|schema|types)\//.test(from) &&
    /^features\/[^/]+\/(views|components|composables|stores)\//.test(to)
  ) {
    errors.add(`${from}: data layer imports ${to}`)
  }
  if (/^ui\//.test(from) && /^api\//.test(to)) {
    errors.add(`${from}: UI imports HTTP layer ${to}`)
  }
}

function inspect(from, code) {
  const source = ts.createSourceFile(
    from + '.tsx',
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  )

  function visit(node) {
    let specifier
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
      specifier = node.moduleSpecifier
    else if (
      ts.isImportEqualsDeclaration(node) &&
      ts.isExternalModuleReference(node.moduleReference)
    ) {
      specifier = node.moduleReference.expression
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      specifier = node.argument.literal
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
    ) {
      specifier = node.arguments[0]
    }
    if (specifier && ts.isStringLiteralLike(specifier)) checkImport(from, specifier.text)
    ts.forEachChild(node, visit)
  }

  visit(source)
}

const visiting = new Set()
const checked = new Set()

function checkCycle(file) {
  if (visiting.has(file)) {
    const chain = [...visiting]
    errors.add(`Cycle: ${[...chain.slice(chain.indexOf(file)), file].join(' -> ')}`)
    return
  }
  if (checked.has(file)) return
  visiting.add(file)
  for (const dependency of graph.get(file)) checkCycle(dependency)
  visiting.delete(file)
  checked.add(file)
}

scan(root)
for (const file of graph.keys()) {
  const code = readFileSync(path.join(root, file), 'utf8')
  if (file.endsWith('.vue')) {
    const { descriptor, errors: sfcErrors } = parse(code, { filename: file })
    for (const error of sfcErrors) errors.add(`${file}: ${String(error)}`)
    for (const script of [descriptor.script, descriptor.scriptSetup]) {
      if (script?.src) checkImport(file, script.src)
      if (script) inspect(file, script.content)
    }
  } else {
    inspect(file, code)
  }
}
for (const file of graph.keys()) checkCycle(file)

if (errors.size) {
  console.error([...errors].join('\n'))
  process.exitCode = 1
} else {
  console.log(`Architecture checked across ${graph.size} source files.`)
}
