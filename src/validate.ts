import type { GenType } from './types.js'

const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/
const HOOK_NAME = /^use[A-Z][A-Za-z0-9]*$/

export function getNameError(type: GenType, name: string) {
    if (type === 'hook') {
        return HOOK_NAME.test(name) ? null : '훅 이름은 use로 시작하는 camelCase여야 해요. 예: useSearchHistory'
    }
    return PASCAL_CASE.test(name) ? null : '이름은 PascalCase여야 해요. 예: LikeButton'
}
