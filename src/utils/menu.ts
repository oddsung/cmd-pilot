import inquirer from 'inquirer';
import type { CommandSuggestion } from '../types';

export async function showCommandMenu(suggestions: CommandSuggestion[]): Promise<CommandSuggestion | null> {
  const { selectedCommand } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedCommand',
      message: 'Select a command to execute:',
      choices: suggestions.map(s => ({
        name: `${s.command} - ${s.explanation}`,
        value: s,
      })),
    },
  ]);

  return selectedCommand;
}

export async function confirmExecution(command: string): Promise<boolean> {
  const { shouldExecute } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'shouldExecute',
      message: `Execute command: ${command}?`,
      default: false,
    },
  ]);

  return shouldExecute;
}

export async function selectProvider(providers: string[]): Promise<string> {
  const { provider } = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Select AI provider:',
      choices: providers,
    },
  ]);

  return provider;
}
