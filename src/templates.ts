import path from 'node:path'
import type { GenFile } from './types.js'

export function componentFiles(dir: string, name: string): GenFile[] {
    return [
        {
            path: path.join(dir, `${name}.tsx`),
            content: `import type { ${name}Props } from './${name}.types'

function ${name}({ className = '' }: ${name}Props) {
    return <div className={className}></div>
}

export default ${name}
`,
        },
        {
            path: path.join(dir, `${name}.types.ts`),
            content: `export interface ${name}Props {
    className?: string
}
`,
        },
        {
            path: path.join(dir, 'index.ts'),
            content: `export { default } from './${name}'
export type { ${name}Props } from './${name}.types'
`,
        },
    ]
}

export function pageFiles(dir: string, name: string): GenFile[] {
    return [
        {
            path: path.join(dir, `${name}.tsx`),
            content: `function ${name}() {
    return <div></div>
}

export default ${name}
`,
        },
        {
            path: path.join(dir, 'index.ts'),
            content: `export { default } from './${name}'
`,
        },
    ]
}

export function hookFiles(dir: string, name: string): GenFile[] {
    return [
        {
            path: path.join(dir, `${name}.ts`),
            content: `function ${name}() {
    return {}
}

export default ${name}
`,
        },
    ]
}
