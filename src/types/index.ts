export interface AIConfig {
  apiKey?: string;
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  clientId?: string;
  clientSecret?: string;
  baseUrl?: string;
  model?: string;
  enabled?: boolean;
  authType?: 'api-key' | 'oauth';
}

export interface OAuthToken {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
}

export interface CommandSuggestion {
  command: string;
  explanation: string;
  confidence?: number;
}

export type OSType = 'linux' | 'darwin' | 'win32';

export interface SystemContext {
  os: OSType;
  platform: string;
  arch: string;
  cwd: string;
}

export interface CLIState {
  history: string[];
  currentInput: string;
}

export type AIProvider = 'gemini' | 'mistral' | 'github' | 'openai';

export interface AppConfig {
  defaultProvider: AIProvider;
  providers: Record<AIProvider, AIConfig>;
  execution: {
    confirmBeforeExecute: boolean;
    showCommandExplanation: boolean;
  };
  history: {
    enabled: boolean;
    maxSize: number;
  };
}
