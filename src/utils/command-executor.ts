import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export async function executeCommand(command: string): Promise<{ stdout: string; stderr: string }> {
  try {
    const { stdout, stderr } = await execAsync(command, { maxBuffer: 1024 * 1024 * 10 });
    return { stdout, stderr };
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string; message: string };
    return {
      stdout: err.stdout || '',
      stderr: err.stderr || err.message,
    };
  }
}

export function validateCommand(command: string): boolean {
  const dangerousCommands = ['rm -rf /', 'mkfs', 'dd if=/dev/zero', ':(){:|:&};:'];
  return !dangerousCommands.some(dangerous => command.includes(dangerous));
}
