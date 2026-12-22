#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { buildFiles, findExisting, getImportPath, writeFiles } from './generate.js'
import { findProjectRoot, listParentComponents } from './project.js'
import { CliError } from './errors.js'
import { ask, choose, closePrompt } from './prompt.js'
import { GEN_TYPES, isGenType, type GenTarget, type GenType } from './types.js'
import { getNameError } from './validate.js'

const HELP = `사용법
  comp-gen                                   질문에 답하며 생성
  comp-gen <type> <Name>                     바로 생성
  comp-gen sub <Name> --parent <부모 경로>    _components 하위에 생성

type
  atom | molecule | organism | sub | page | hook

옵션
  --parent <경로>   sub의 부모 컴포넌트 (src/components 기준, 예: organism/SearchSection)
  --src <경로>      src 폴더 직접 지정 (기본: 가장 가까운 package.json 옆 src)
  --dry-run         파일을 만들지 않고 만들 파일만 보여줌
  -h, --help        도움말

예시
  comp-gen molecule LikeButton
  comp-gen sub SearchHistory --parent organism/SearchSection
  comp-gen page WishlistPage
  comp-gen hook useSearchHistory`

function resolveSrcDir(srcOption?: string) {
    if (srcOption) return path.resolve(srcOption)
    const root = findProjectRoot(process.cwd())
    if (!root) throw new CliError('package.json을 찾을 수 없어요. 프로젝트 폴더에서 실행하거나 --src로 지정해 주세요.')
    return path.join(root, 'src')
}

function parseType(value: string) {
    if (!isGenType(value)) throw new CliError(`알 수 없는 type이에요: ${value}\n\n${HELP}`)
    return value
}

async function askType() {
    const index = await choose('무엇을 만들까요?', GEN_TYPES.map((item) => item.label))
    return GEN_TYPES[index].type
}

async function askName(type: GenType) {
    while (true) {
        const name = await ask(type === 'hook' ? '훅 이름 (예: useSearchHistory): ' : '이름 (예: LikeButton): ')
        const error = getNameError(type, name)
        if (!error) return name
        console.log(error)
    }
}

async function askParent(srcDir: string) {
    const parents = listParentComponents(srcDir)
    if (parents.length === 0) throw new CliError('src/components 안에 부모로 쓸 컴포넌트가 없어요.')
    const index = await choose('어느 컴포넌트 안에 만들까요?', parents)
    return parents[index]
}

async function resolveTarget(srcDir: string, positionals: string[], parentOption?: string): Promise<GenTarget> {
    const [typeArg, nameArg] = positionals
    const type = typeArg === undefined ? await askType() : parseType(typeArg)
    const name = nameArg ?? (await askName(type))
    const nameError = getNameError(type, name)
    if (nameError) throw new CliError(nameError)

    if (type !== 'sub') return { type, name }

    const parent = parentOption ?? (await askParent(srcDir))
    const parentDir = path.join(srcDir, 'components', parent)
    if (!fs.existsSync(path.join(parentDir, `${path.basename(parent)}.tsx`))) {
        throw new CliError(`부모 컴포넌트를 찾을 수 없어요: src/components/${parent}`)
    }
    return { type, name, parent }
}

async function main() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: {
            parent: { type: 'string' },
            src: { type: 'string' },
            'dry-run': { type: 'boolean', default: false },
            help: { type: 'boolean', short: 'h', default: false },
        },
    })

    if (values.help) {
        console.log(HELP)
        return
    }

    const srcDir = resolveSrcDir(values.src)
    const target = await resolveTarget(srcDir, positionals, values.parent)
    const files = buildFiles(srcDir, target)

    const existing = findExisting(files)
    if (existing.length > 0) {
        throw new CliError(`이미 있는 파일이라 만들지 않았어요.\n${existing.map((file) => `  ${path.relative(process.cwd(), file)}`).join('\n')}`)
    }

    const isDryRun = values['dry-run']
    if (!isDryRun) writeFiles(files)

    console.log(isDryRun ? '\n만들 파일 (dry-run)' : '\n만든 파일')
    files.forEach((file) => console.log(`  ${path.relative(process.cwd(), file.path)}`))
    if (target.type !== 'sub') console.log(`\nimport ${target.name} from '${getImportPath(srcDir, target)}'`)
}

main()
    .catch((error: unknown) => {
        if (error instanceof CliError || (error instanceof Error && 'code' in error && String(error.code).startsWith('ERR_PARSE_ARGS'))) {
            console.error(error.message)
        } else {
            console.error(error)
        }
        process.exitCode = 1
    })
    .finally(closePrompt)
