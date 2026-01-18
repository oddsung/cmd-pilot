import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import type { AppConfig, AIProvider, AIConfig } from '../types';

const CONFIG_DIR = path.join(os.homedir(), '.cpil');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG: AppConfig = {
  defaultProvider: 'gemini',
  providers: {
    gemini: { enabled: false, model: 'gemini-2.0-flash' },
    mistral: { enabled: false, model: 'mistral-small-latest' },
    github: { enabled: false },
    openai: { enabled: false, model: 'gpt-4o-mini' },
  },
  execution: {
    confirmBeforeExecute: true,
    showCommandExplanation: true,
  },
  history: {
    enabled: true,
    maxSize: 100,
  },
};

export function loadConfig(): AppConfig {
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      ensureConfigDir();
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(DEFAULT_CONFIG, null, 2));
      return DEFAULT_CONFIG;
    }
    const content = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return { ...DEFAULT_CONFIG, ...JSON.parse(content) };
  } catch (error) {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(config: AppConfig): void {
  ensureConfigDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function updateProviderConfig(provider: AIProvider, config: Partial<AIConfig>): void {
  const appConfig = loadConfig();
  appConfig.providers[provider] = { ...appConfig.providers[provider], ...config };
  saveConfig(appConfig);
}

export function getConfigDir(): string {
  return CONFIG_DIR;
}

export function getConfigPath(): string {
  return CONFIG_FILE;
}

function ensureConfigDir(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}
