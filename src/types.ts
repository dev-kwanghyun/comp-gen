export type GenType = 'atom' | 'molecule' | 'organism' | 'sub' | 'page' | 'hook'

export interface GenTarget {
    type: GenType
    name: string
    parent?: string
}

export interface GenFile {
    path: string
    content: string
}

export const GEN_TYPES: { type: GenType; label: string }[] = [
    { type: 'atom', label: 'atom      src/components/atom/<Name>' },
    { type: 'molecule', label: 'molecule  src/components/molecule/<Name>' },
    { type: 'organism', label: 'organism  src/components/organism/<Name>' },
    { type: 'sub', label: 'sub       <부모 컴포넌트>/_components/<Name>' },
    { type: 'page', label: 'page      src/pages/<Name>' },
    { type: 'hook', label: 'hook      src/hooks/<useName>.ts' },
]

export function isGenType(value: string): value is GenType {
    return GEN_TYPES.some((item) => item.type === value)
}
