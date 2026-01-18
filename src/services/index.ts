import type { AIConfig, AIProvider } from '../types';
import { GeminiService } from './gemini-service';
import { MistralService } from './mistral-service';
import { GitHubService } from './github-service';
import { OpenAIService } from './openai-service';
import { AIService } from './ai-service';

export { AIService } from './ai-service';
export { GeminiService, MistralService, GitHubService, OpenAIService };

export function createAIService(provider: AIProvider, config: AIConfig): InstanceType<typeof AIService> {
  switch (provider) {
    case 'gemini':
      if (!config.apiKey) throw new Error('Gemini requires apiKey');
      return new GeminiService({ ...config, apiKey: config.apiKey });
    case 'mistral':
      if (!config.apiKey) throw new Error('Mistral requires apiKey');
      return new MistralService({ ...config, apiKey: config.apiKey });
    case 'github':
      if (!config.token) throw new Error('GitHub requires token');
      return new GitHubService({ ...config, token: config.token });
    case 'openai':
      if (!config.apiKey) throw new Error('OpenAI requires apiKey');
      return new OpenAIService({ ...config, apiKey: config.apiKey });
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
