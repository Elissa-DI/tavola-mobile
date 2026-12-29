const { readFileSync } = require('node:fs')
const { dirname, join } = require('node:path')

const PACKAGE = 'lucide-react-native'

/** Icon name -> file name, read from the package itself so aliases work too. */
function readIcons() {
  const dist = dirname(dirname(require.resolve(PACKAGE)))
  const index = readFileSync(join(dist, 'esm/lucide-react-native.mjs'), 'utf8')
  const icons = new Map()
  for (const [, names, file] of index.matchAll(
    /export \{([^}]+)\} from ['"]\.\/icons\/([\w-]+)\.mjs['"]/g,
  )) {
    for (const [, name] of names.matchAll(/default as (\w+)/g)) icons.set(name, file)
  }
  return icons
}

/**
 * Metro bundles every file a package exports. This turns
 * `import { House } from 'lucide-react-native'` into an import of that one icon,
 * which leaves about 2,000 files out of the app.
 */
module.exports = ({ types: t }) => {
  const icons = readIcons()
  return {
    visitor: {
      ImportDeclaration(path) {
        if (path.node.source.value !== PACKAGE || path.node.importKind === 'type') return
        const rest = []
        const single = []
        for (const item of path.node.specifiers) {
          const file =
            item.importKind !== 'type' && t.isImportSpecifier(item) && icons.get(item.imported.name)
          if (file) {
            single.push(
              t.importDeclaration(
                [t.importDefaultSpecifier(t.identifier(item.local.name))],
                t.stringLiteral(`${PACKAGE}/icons/${file}`),
              ),
            )
          } else if (item.importKind !== 'type') rest.push(item)
        }
        if (single.length === 0) return
        if (rest.length > 0) single.push(t.importDeclaration(rest, t.stringLiteral(PACKAGE)))
        path.replaceWithMultiple(single)
      },
    },
  }
}
