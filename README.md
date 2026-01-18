# cpil

AI-powered CLI command assistant - Ask questions in natural language and get executable shell commands.

## Features

- 🤖 Multiple AI provider support (Gemini, Mistral, OpenAI, GitHub Copilot)
- 🎯 Interactive command selection with arrow keys
- ✅ Confirmation before execution for safety
- 🔄 Multiple command suggestions
- 🔧 Easy configuration wizard
- 💾 Secure credential storage

## Installation

```bash
# Install globally
npm install -g cpil

# Or build from source
git clone <repo>
cd cpil
bun install
bun run build:cli
sudo cp dist/cpil /usr/local/bin/
```

## Quick Start

### 1. Initialize Configuration

```bash
cpil init
```

This will guide you through setting up your preferred AI provider.

### 2. Use cpil

```bash
# Get command suggestions
cpil "rename test.pdf to sample.pdf"

# Use a specific provider
cpil -p gemini "change IP address"

# Execute without confirmation
cpil -e "list all running processes"
```

## Configuration

### Setup Wizard

```bash
cpil init
```

### Configure Specific Provider

```bash
cpil config --provider gemini
cpil config --provider mistral
cpil config --provider openai
```

### Supported Providers

#### Gemini (Google)
- **API Key**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)
- **Default Model**: `gemini-2.0-flash`

#### Mistral
- **API Key**: Get from [Mistral AI Console](https://console.mistral.ai/)
- **Default Model**: `mistral-small-latest`

#### OpenAI
- **API Key**: Get from [OpenAI Platform](https://platform.openai.com/api-keys)
- **Default Model**: `gpt-4o-mini`

#### GitHub Copilot
- **Token**: GitHub Personal Access Token with Copilot access
- Coming soon

## Usage Examples

### File Operations

```bash
cpil "rename test.pdf to sample.pdf"
cpil "find all .jpg files larger than 1MB"
cpil "compress all files in current directory"
```

### System Administration

```bash
cpil "show system memory usage"
cpil "check disk space"
cpil "list all running processes"
```

### Development

```bash
cpil "install node dependencies"
cpil "run tests in TypeScript project"
cpil "check for linting errors"
```

## Configuration File

Configuration is stored in `~/.cpil/config.json`:

```json
{
  "defaultProvider": "gemini",
  "providers": {
    "gemini": {
      "enabled": true,
      "model": "gemini-2.0-flash",
      "apiKey": "your-api-key"
    },
    "mistral": {
      "enabled": false,
      "model": "mistral-small-latest"
    }
  },
  "execution": {
    "confirmBeforeExecute": true,
    "showCommandExplanation": true
  },
  "history": {
    "enabled": true,
    "maxSize": 100
  }
}
```

## Options

- `-p, --provider <provider>` - Specify AI provider
- `-e, --execute` - Execute without confirmation
- `-h, --help` - Show help

## Commands

- `cpil init` - Initial setup wizard
- `cpil config [options]` - Configure AI providers
- `cpil [query]` - Get command suggestions

## Development

```bash
# Install dependencies
bun install

# Run in development
bun run dev

# Type checking
bun run typecheck

# Build
bun run build
bun run build:cli

# Tests
bun test
```

## Security

- API keys are stored in `~/.cpil/config.json`
- Consider using environment variables for production use
- Be cautious with commands that modify your system

## Contributing

Contributions welcome! Please read our contributing guidelines and submit pull requests.

## License

MIT License - see LICENSE file for details.

## Roadmap

- [ ] Command history and favorites
- [ ] Custom prompt templates
- [ ] Multi-language support
- [ ] Command categories and filters
- [ ] GitHub Copilot integration
- [ ] Web interface for configuration
