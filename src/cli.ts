#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import { GeminiService } from './services/gemini-service';
import { MistralService } from './services/mistral-service';
import { OpenAIService } from './services/openai-service';
import { GitHubService } from './services/github-service';
import { showCommandMenu, confirmExecution, executeCommand, validateCommand, loadConfig, saveConfig, updateProviderConfig, getSystemContext } from './utils';
import type { AppConfig, AIProvider, AIConfig } from './types';

const systemContext = getSystemContext();

const program = new Command();
const config = loadConfig();

program
  .name('cpil')
  .description('AI-powered CLI command assistant')
  .version('0.0.1');

program
  .argument('[query]', 'Command description or question')
  .option('-p, --provider <provider>', 'AI provider to use')
  .option('-e, --execute', 'Execute the selected command without confirmation')
  .action(async (query, options) => {
    if (!query) {
      program.help();
      return;
    }

    const providerStr = options.provider || config.defaultProvider;
    const provider = (['gemini', 'mistral', 'github', 'openai'] as const).includes(providerStr as any)
      ? (providerStr as AIProvider)
      : config.defaultProvider;

    if (!isProviderConfigured(provider)) {
      console.log(chalk.yellow(`\n${provider} provider is not configured. Please run: cpil config --provider ${provider}`));
      process.exit(1);
    }

    await suggestAndExecute(query, provider, options.execute);
  });

program
  .command('config')
  .description('Configure AI providers')
  .option('-p, --provider <provider>', 'Provider to configure')
  .action(async (options) => {
    if (options.provider) {
      await configureProvider(options.provider);
    } else {
      await interactiveConfiguration();
    }
  });

program
  .command('init')
  .description('Initial setup wizard')
  .action(async () => {
    console.log(chalk.cyan('\n🚀 Welcome to cpil - AI-powered CLI command assistant\n'));
    await interactiveConfiguration();
    console.log(chalk.green('\n✅ Configuration complete! You can now use cpil with your query.\n'));
  });

program.parse();

async function suggestAndExecute(query: string, providerName: AIProvider, autoExecute: boolean): Promise<void> {
  const spinner = ora(`Generating command suggestions using ${providerName}...`).start();

  try {
    const suggestions = await getCommandSuggestions(query, providerName);
    spinner.stop();

    if (suggestions.length === 0) {
      console.log(chalk.yellow('\nNo command suggestions found.'));
      return;
    }

    console.log(chalk.cyan(`\n${suggestions.length} command suggestion(s) found:\n`));

    const selected = await showCommandMenu(suggestions);

    if (!selected) {
      console.log(chalk.yellow('\nNo command selected.'));
      return;
    }

    const { command, explanation } = selected;

    if (config.execution.showCommandExplanation) {
      console.log(chalk.gray(`\nExplanation: ${explanation}\n`));
    }

    if (!autoExecute && config.execution.confirmBeforeExecute) {
      const confirmed = await confirmExecution(command);
      if (!confirmed) {
        console.log(chalk.yellow('\nExecution cancelled.'));
        return;
      }
    }

    console.log(chalk.cyan(`\nExecuting: ${command}\n`));

    if (!validateCommand(command)) {
      console.log(chalk.red('\n⚠️  Warning: This command may be dangerous. Please review carefully.\n'));
    }

    const { stdout, stderr } = await executeCommand(command);

    if (stdout) {
      console.log(chalk.green(stdout));
    }

    if (stderr) {
      console.error(chalk.red(stderr));
    }

    console.log(chalk.cyan('\n✓ Command executed\n'));
  } catch (error) {
    spinner.stop();
    console.error(chalk.red('\nError:'), error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

async function getCommandSuggestions(query: string, providerName: AIProvider) {
  const providerConfig = config.providers[providerName];

  switch (providerName) {
    case 'gemini':
      if (!providerConfig.apiKey) throw new Error('Gemini API key not configured');
      return new GeminiService({ ...providerConfig, apiKey: providerConfig.apiKey }, systemContext).suggestCommand(query);
    case 'mistral':
      if (!providerConfig.apiKey) throw new Error('Mistral API key not configured');
      return new MistralService({ ...providerConfig, apiKey: providerConfig.apiKey }, systemContext).suggestCommand(query);
    case 'openai':
      if (!providerConfig.apiKey) throw new Error('OpenAI API key not configured');
      return new OpenAIService({ ...providerConfig, apiKey: providerConfig.apiKey }, systemContext).suggestCommand(query);
    case 'github':
      if (!providerConfig.token) throw new Error('GitHub token not configured');
      return new GitHubService({ ...providerConfig, token: providerConfig.token }, systemContext).suggestCommand(query);
    default:
      throw new Error(`Unknown provider: ${providerName}`);
  }
}

async function configureProvider(provider: AIProvider): Promise<void> {
  console.log(chalk.cyan(`\nConfiguring ${provider} provider...\n`));

  const { authType } = await inquirer.prompt([
    {
      type: 'list',
      name: 'authType',
      message: 'Select authentication type:',
      choices: [
        { name: 'API Key (Simple)', value: 'api-key' },
        { name: 'OAuth (Browser-based)', value: 'oauth' },
      ],
      when: provider === 'github' || provider === 'gemini',
      default: 'api-key',
    },
  ]);

  let providerConfig: AIConfig = {};

  if (authType === 'oauth') {
    await configureOAuth(provider, providerConfig);
  } else {
    await configureApiKey(provider, providerConfig);
  }

  updateProviderConfig(provider, providerConfig);
  console.log(chalk.green(`\n✅ ${provider} provider configured successfully.\n`));
}

async function configureOAuth(provider: AIProvider, config: AIConfig): Promise<void> {
  const { OAuthService } = await import('./utils/oauth-service');

  if (provider === 'github') {
    console.log(chalk.yellow('GitHub OAuth requires Client ID and Client Secret.'));
    console.log(chalk.gray('Get them from: https://github.com/settings/developers\n'));

    const { clientId, clientSecret } = await inquirer.prompt([
      {
        type: 'input',
        name: 'clientId',
        message: 'GitHub Client ID:',
        validate: (input) => input.trim().length > 0 || 'Client ID is required',
      },
      {
        type: 'password',
        name: 'clientSecret',
        message: 'GitHub Client Secret:',
        validate: (input) => input.trim().length > 0 || 'Client Secret is required',
      },
    ]);

    try {
      const token = await OAuthService.githubOAuth(clientId, clientSecret);
      config.accessToken = token.access_token;
      config.refreshToken = token.refresh_token;
      config.clientId = clientId;
      config.clientSecret = clientSecret;
      config.authType = 'oauth';
    } catch (error) {
      console.error(chalk.red(`OAuth failed: ${error instanceof Error ? error.message : String(error)}`));
      throw error;
    }
  } else if (provider === 'gemini') {
    console.log(chalk.yellow('Google OAuth requires Client ID and Client Secret.'));
    console.log(chalk.gray('Get them from: https://console.cloud.google.com/apis/credentials\n'));

    const { clientId, clientSecret } = await inquirer.prompt([
      {
        type: 'input',
        name: 'clientId',
        message: 'Google Client ID:',
        validate: (input) => input.trim().length > 0 || 'Client ID is required',
      },
      {
        type: 'password',
        name: 'clientSecret',
        message: 'Google Client Secret:',
        validate: (input) => input.trim().length > 0 || 'Client Secret is required',
      },
    ]);

    try {
      const token = await OAuthService.googleOAuth(clientId, clientSecret);
      config.accessToken = token.access_token;
      config.refreshToken = token.refresh_token;
      config.clientId = clientId;
      config.clientSecret = clientSecret;
      config.authType = 'oauth';
    } catch (error) {
      console.error(chalk.red(`OAuth failed: ${error instanceof Error ? error.message : String(error)}`));
      throw error;
    }
  } else {
    console.log(chalk.yellow(`OAuth not yet implemented for ${provider}. Using API Key authentication.`));
    await configureApiKey(provider, config);
  }
}

async function configureApiKey(provider: AIProvider, config: AIConfig): Promise<void> {
  const answers = await inquirer.prompt([
    {
      type: 'password',
      name: 'apiKey',
      message: 'Enter API Key:',
      when: provider !== 'github',
      validate: (input) => input.trim().length > 0 || 'API Key is required',
    },
    {
      type: 'password',
      name: 'token',
      message: 'Enter GitHub Token:',
      when: provider === 'github',
      validate: (input) => input.trim().length > 0 || 'Token is required',
    },
    {
      type: 'input',
      name: 'model',
      message: 'Enter model name (optional):',
      default: getDefaultModel(provider),
      when: provider !== 'github',
    },
  ]);

  Object.assign(config, answers, { authType: 'api-key' });
}

async function interactiveConfiguration(): Promise<void> {
  const { provider } = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Select AI provider to configure:',
      choices: [
        { name: 'Gemini (Google)', value: 'gemini' },
        { name: 'Mistral', value: 'mistral' },
        { name: 'OpenAI', value: 'openai' },
        { name: 'GitHub Copilot', value: 'github' },
      ],
    },
  ]);

  await configureProvider(provider);

  const { setDefault } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'setDefault',
      message: `Set ${provider} as default provider?`,
      default: true,
    },
  ]);

  if (setDefault) {
    const newConfig = loadConfig();
    newConfig.defaultProvider = provider;
    saveConfig(newConfig);
  }
}

function isProviderConfigured(provider: AIProvider): boolean {
  const providerConfig = config.providers[provider];
  return providerConfig.enabled === true && !!(providerConfig.apiKey || providerConfig.token);
}

function getDefaultModel(provider: AIProvider): string {
  switch (provider) {
    case 'gemini':
      return 'gemini-2.0-flash';
    case 'mistral':
      return 'mistral-small-latest';
    case 'openai':
      return 'gpt-4o-mini';
    default:
      return '';
  }
}
