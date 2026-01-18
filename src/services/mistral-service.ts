import { Mistral } from '@mistralai/mistralai';
import type { CommandSuggestion, AIConfig } from '../types';
import { AIService } from './ai-service';

export class MistralService extends AIService {
  private client: Mistral;

  constructor(config: AIConfig & { apiKey: string }, systemContext?: import('../types').SystemContext) {
    super(config, systemContext);
    this.client = new Mistral({ apiKey: config.apiKey });
  }

  async suggestCommand(query: string): Promise<CommandSuggestion[]> {
    const model = this.config.model || 'mistral-small-latest';

    const response = await this.client.chat.complete({
      model,
      messages: [
        {
          role: 'user',
          content: this.buildPrompt(query),
        },
      ],
    });

    const content = response.choices[0]?.message?.content || '';
    if (typeof content === 'string') {
      return this.parseResponse(content);
    }
    return [];
  }

  async executeCommand(command: string): Promise<string> {
    return command;
  }

  private buildPrompt(query: string): string {
    const osName = this.systemContext.os === 'darwin' ? 'macOS' : 
                   this.systemContext.os === 'win32' ? 'Windows' : 'Linux';
    const shellInfo = this.systemContext.os === 'win32' ? 'PowerShell or CMD' : 'bash/zsh/sh';
    const rootPath = this.systemContext.os === 'win32' ? 'C:\\' : '/';

    return `You are a CLI command assistant for ${osName} using ${shellInfo}.

Current working directory: ${this.systemContext.cwd}

CRITICAL RULE for search scope:
- If the user asks to search in "entire system", "all files on system", "system-wide", "시스템 전체", "모든 파일", "시스템에서 존재하는", or requests to search the whole system, you MUST use the root path (${rootPath}) instead of current directory (.)
- Default to searching in current directory (.) only if the user explicitly says "current directory" or "현재 디렉토리" or similar

For the following request, provide ONLY shell commands compatible with ${osName}.
Format each command on a new line with a brief explanation separated by " - ".
Return exactly 3-5 command suggestions maximum.

Request: ${query}`;
  }

  private parseResponse(response: string): CommandSuggestion[] {
    const lines = response.split('\n').filter(line => line.trim());
    return lines.map(line => {
      const parts = line.split(' - ');
      return {
        command: parts[0].trim(),
        explanation: parts[1]?.trim() || '',
      };
    }).filter(cmd => cmd.command.length > 0);
  }
}
