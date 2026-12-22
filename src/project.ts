import fs from 'node:fs'
import path from 'node:path'

const COMPONENT_LAYERS = ['atom', 'molecule', 'organism', 'layout']

export function findProjectRoot(from: string) {
    let current = path.resolve(from)
    while (true) {
        if (fs.existsSync(path.join(current, 'package.json'))) return current
        const parent = path.dirname(current)
        if (parent === current) return null
        current = parent
    }
}

function isComponentDir(dir: string) {
    return fs.existsSync(path.join(dir, `${path.basename(dir)}.tsx`))
}

function listSubDirs(dir: string) {
    if (!fs.existsSync(dir)) return []
    return fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => path.join(dir, entry.name))
}

function collectComponents(dir: string): string[] {
    if (!isComponentDir(dir)) return []
    const children = listSubDirs(path.join(dir, '_components')).flatMap(collectComponents)
    return [dir, ...children]
}

export function listParentComponents(srcDir: string) {
    const componentsDir = path.join(srcDir, 'components')
    return COMPONENT_LAYERS.flatMap((layer) => listSubDirs(path.join(componentsDir, layer)))
        .flatMap(collectComponents)
        .map((dir) => path.relative(componentsDir, dir))
}
