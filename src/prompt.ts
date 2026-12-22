import readline from 'node:readline'
import { stdin as input, stdout as output } from 'node:process'
import { CliError } from './errors.js'

let rl: readline.Interface | null = null
const lines: string[] = []
const waiters: ((line: string | null) => void)[] = []
let isClosed = false

function getInterface() {
    if (rl) return rl
    rl = readline.createInterface({ input, terminal: false })
    rl.on('line', (line) => {
        const waiter = waiters.shift()
        if (waiter) waiter(line)
        else lines.push(line)
    })
    rl.on('close', () => {
        isClosed = true
        waiters.splice(0).forEach((waiter) => waiter(null))
    })
    return rl
}

function nextLine() {
    getInterface()
    const line = lines.shift()
    if (line !== undefined) return Promise.resolve(line)
    if (isClosed) return Promise.resolve(null)
    return new Promise<string | null>((resolve) => waiters.push(resolve))
}

export async function ask(question: string) {
    output.write(question)
    const line = await nextLine()
    if (line === null) throw new CliError('\n입력이 끝나서 중단했어요.')
    if (!input.isTTY) output.write(`${line}\n`)
    return line.trim()
}

export async function choose(question: string, options: string[]) {
    options.forEach((option, index) => console.log(`  ${index + 1}) ${option}`))
    while (true) {
        const answer = Number(await ask(`${question} (1-${options.length}): `))
        if (Number.isInteger(answer) && answer >= 1 && answer <= options.length) return answer - 1
        console.log('목록에 있는 번호를 입력해 주세요.')
    }
}

export function closePrompt() {
    rl?.close()
}
