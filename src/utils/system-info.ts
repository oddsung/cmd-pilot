import type { SystemContext, OSType } from '../types';

export function getSystemContext(): SystemContext {
  return {
    os: process.platform as OSType,
    platform: process.platform,
    arch: process.arch,
    cwd: process.cwd(),
  };
}

export function getOSShellName(): string {
  const os = process.platform;
  switch (os) {
    case 'linux':
      return 'bash/sh';
    case 'darwin':
      return 'zsh/bash';
    case 'win32':
      return 'PowerShell/CMD';
    default:
      return 'shell';
  }
}

export function getOSDisplayName(): string {
  const os = process.platform;
  switch (os) {
    case 'linux':
      return 'Linux';
    case 'darwin':
      return 'macOS';
    case 'win32':
      return 'Windows';
    default:
      return os;
  }
}
