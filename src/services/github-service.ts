import { Octokit } from 'octokit';
import type { CommandSuggestion, AIConfig } from '../types';
import { AIService } from './ai-service';

export class GitHubService extends AIService {
  private octokit: Octokit;

  constructor(config: AIConfig & { token: string }, systemContext?: import('../types').SystemContext) {
    super(config, systemContext);
    this.octokit = new Octokit({ auth: config.token });
  }

  async suggestCommand(query: string): Promise<CommandSuggestion[]> {
    throw new Error('GitHub Copilot CLI integration not yet implemented');
  }

  async executeCommand(command: string): Promise<string> {
    return command;
  }
}
