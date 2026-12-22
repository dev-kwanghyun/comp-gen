import fs from 'node:fs'
import path from 'node:path'
import { componentFiles, hookFiles, pageFiles } from './templates.js'
import type { GenFile, GenTarget } from './types.js'

function getTargetDir(srcDir: string, target: GenTarget) {
    const componentsDir = path.join(srcDir, 'components')
    switch (target.type) {
        case 'sub':
            return path.join(componentsDir, target.parent ?? '', '_components', target.name)
        case 'page':
            return path.join(srcDir, 'pages', target.name)
        case 'hook':
            return path.join(srcDir, 'hooks')
        default:
            return path.join(componentsDir, target.type, target.name)
    }
}

export function buildFiles(srcDir: string, target: GenTarget): GenFile[] {
    const dir = getTargetDir(srcDir, target)
    if (target.type === 'page') return pageFiles(dir, target.name)
    if (target.type === 'hook') return hookFiles(dir, target.name)
    return componentFiles(dir, target.name)
}

export function getImportPath(srcDir: string, target: GenTarget) {
    const dir = getTargetDir(srcDir, target)
    const relative = path.relative(srcDir, target.type === 'hook' ? path.join(dir, target.name) : dir)
    return `@/${relative.split(path.sep).join('/')}`
}

export function findExisting(files: GenFile[]) {
    return files.filter((file) => fs.existsSync(file.path)).map((file) => file.path)
}

export function writeFiles(files: GenFile[]) {
    for (const file of files) {
        fs.mkdirSync(path.dirname(file.path), { recursive: true })
        fs.writeFileSync(file.path, file.content)
    }
}
