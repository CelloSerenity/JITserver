
export async function executeScript(source, pid, command, prepare, log) {
    const get_pid = () => pid;
    const send_command = command;
    const hasTXM = () => true;
    const prepare_memory_region = (start, size) => prepare(BigInt(start), BigInt(size));
    const adapt = text => text
        .replace(/\b(send_command|prepare_memory_region)\s*\(/g, 'await $1(')
        .replace(/function (attach|JIT26\w+|runScriptAndCapture)\(/g, 'async function $1(')
        .replace(/\bcommand\(brkResponse\)/g, 'await command(brkResponse)')
        .replace(/const res = runScriptAndCapture\(/g, 'const res = await runScriptAndCapture(')
        .replace('const value = eval(scriptText);', 'const value = await eval("(async () => {" + adapt(scriptText) + "\\n})()");')
        .replace(/^attach\((\d+)\);/gm, 'await attach($1);');
    await eval('(async () => {' + adapt(source) + '\n})()');
}
