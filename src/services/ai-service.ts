import type { AIConfig, CommandSuggestion, SystemContext } from '../types';

export abstract class AIService {
  protected config: AIConfig;
  protected systemContext: SystemContext;

  constructor(config: AIConfig = {}, systemContext?: SystemContext) {
    this.config = config;
    this.systemContext = systemContext || {
      os: 'linux',
      platform: process.platform,
      arch: process.arch,
      cwd: process.cwd(),
    };
  }

  abstract suggestCommand(query: string): Promise<CommandSuggestion[]>;
  abstract executeCommand(command: string): Promise<string>;
}
