/**
 * Claude Code-like CLI Experience
 *
 * Features:
 * - Multi-line input with ``` delimiters or Ctrl+D
 * - @ file references (@src/example.ts)
 * - Slash commands (/file, /search, etc.)
 * - Better visual feedback and formatting
 * - Context display showing referenced files
 * - Progress indicators
 * - Syntax highlighting (basic)
 */

import 'dotenv/config';
import { OpenAIClient, OpenRouterClient } from '../llm/llmClients.js';
import { ConversationContext } from '../core/context.js';
import { createDefaultToolRegistry } from '../tools/toolRegistry.js';
import { UnifiedAgent } from '../agents/unifiedAgent.js';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import { resolve, basename } from 'path';
import * as readline from 'readline/promises';

// ANSI color codes for better UX
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',

  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  gray: '\x1b[90m',

  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
};

interface FileReference {
  path: string;
  content?: string;
  error?: string;
}

interface InputContext {
  text: string;
  fileReferences: FileReference[];
  isMultiline: boolean;
}

export class ClaudeCodeCLI {
  private agent: UnifiedAgent;
  private multilineBuffer: string[] = [];
  private inMultilineMode: boolean = false;
  private contextFiles: Map<string, string> = new Map();

  constructor(agent: UnifiedAgent) {
    this.agent = agent;
  }

  /**
   * Print with color
   */
  private print(text: string, color: keyof typeof colors = 'reset'): void {
    console.log(colors[color] + text + colors.reset);
  }

  /**
   * Print header
   */
  private printHeader(): void {
    console.clear();
    this.print('╭─────────────────────────────────────────────────────────────╮', 'cyan');
    this.print('│                  🤖 AI Agent - Claude Code Style            │', 'cyan');
    this.print('╰─────────────────────────────────────────────────────────────╯', 'cyan');
    console.log('');
    this.print('💡 Quick Tips:', 'yellow');
    this.print('  • Type your message and press Enter', 'gray');
    this.print('  • Use ``` to start/end multi-line input', 'gray');
    this.print('  • Use @filename to reference files (e.g., @src/app.ts)', 'gray');
    this.print('  • Use /command for actions (e.g., /file read, /search)', 'gray');
    this.print('  • Type /help for all commands', 'gray');
    console.log('');
  }

  /**
   * Print help
   */
  private printHelp(): void {
    console.log('');
    this.print('╭─────────────────────────────────────────────────────────────╮', 'cyan');
    this.print('│                     Available Commands                      │', 'cyan');
    this.print('╰─────────────────────────────────────────────────────────────╯', 'cyan');
    console.log('');

    this.print('📝 Input Modes:', 'yellow');
    console.log('  <message>              Send message immediately');
    console.log('  ```                    Start multi-line input');
    console.log('  ... (type content)');
    console.log('  ```                    End and send multi-line input');
    console.log('  @file.ts               Reference a file in your message');
    console.log('');

    this.print('📁 File Commands:', 'yellow');
    console.log('  /file read <path>      Read and display file');
    console.log('  /file write <path>     Write content to file');
    console.log('  /file edit <path>      Edit file content');
    console.log('  /file list [path]      List files in directory');
    console.log('  /file search <query>   Search in files');
    console.log('');

    this.print('🔍 Search Commands:', 'yellow');
    console.log('  /search <query>        Search in codebase');
    console.log('  /search web <query>    Search the web');
    console.log('');

    this.print('⚙️  Agent Commands:', 'yellow');
    console.log('  /status                Show agent status');
    console.log('  /tasks                 Show task queue');
    console.log('  /tools                 List available tools');
    console.log('  /context               Show current context');
    console.log('  /clear                 Clear conversation');
    console.log('  /reset                 Reset agent');
    console.log('');

    this.print('🔧 System Commands:', 'yellow');
    console.log('  /help                  Show this help');
    console.log('  /quit, /exit           Exit the CLI');
    console.log('');
  }

  /**
   * Parse file references from input (@filename)
   */
  private async parseFileReferences(text: string): Promise<FileReference[]> {
    const fileRefs: FileReference[] = [];
    const pattern = /@([\w\-./]+\.\w+)/g;
    const matches = text.matchAll(pattern);

    for (const match of matches) {
      const filePath = match[1];
      const resolvedPath = resolve(filePath);

      try {
        if (existsSync(resolvedPath)) {
          const content = await readFile(resolvedPath, 'utf-8');
          fileRefs.push({
            path: filePath,
            content,
          });
          this.contextFiles.set(filePath, content);
        } else {
          fileRefs.push({
            path: filePath,
            error: 'File not found',
          });
        }
      } catch (error) {
        fileRefs.push({
          path: filePath,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return fileRefs;
  }

  /**
   * Process input and extract context
   */
  private async processInput(input: string): Promise<InputContext> {
    const fileReferences = await this.parseFileReferences(input);

    return {
      text: input,
      fileReferences,
      isMultiline: this.inMultilineMode,
    };
  }

  /**
   * Display file references context
   */
  private displayFileContext(fileRefs: FileReference[]): void {
    if (fileRefs.length === 0) return;

    console.log('');
    this.print('📎 Referenced Files:', 'cyan');
    fileRefs.forEach(ref => {
      if (ref.error) {
        this.print(`  ✗ ${ref.path} - ${ref.error}`, 'red');
      } else {
        const lines = ref.content?.split('\n').length || 0;
        this.print(`  ✓ ${ref.path} (${lines} lines)`, 'green');
      }
    });
    console.log('');
  }

  /**
   * Build enhanced message with file context
   */
  private buildMessageWithContext(input: string, fileRefs: FileReference[]): string {
    let message = input;

    // Add file contents to message
    if (fileRefs.length > 0) {
      message += '\n\n---\n**Referenced Files:**\n';
      fileRefs.forEach(ref => {
        if (ref.content && !ref.error) {
          message += `\n### ${ref.path}\n\`\`\`\n${ref.content}\n\`\`\`\n`;
        }
      });
    }

    return message;
  }

  /**
   * Handle slash commands
   */
  private async handleSlashCommand(input: string): Promise<boolean> {
    const parts = input.slice(1).trim().split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (command) {
      case 'help':
        this.printHelp();
        return true;

      case 'quit':
      case 'exit':
        this.print('\n👋 Goodbye!', 'cyan');
        await this.agent.shutdown();
        return false;

      case 'status':
        await this.showStatus();
        return true;

      case 'tasks':
        await this.showTasks();
        return true;

      case 'tools':
        await this.showTools();
        return true;

      case 'context':
        this.showContext();
        return true;

      case 'clear':
        console.clear();
        this.printHeader();
        return true;

      case 'reset':
        await this.agent.reset();
        this.contextFiles.clear();
        this.print('✅ Agent reset complete', 'green');
        return true;

      case 'file':
        await this.handleFileCommand(args);
        return true;

      case 'search':
        await this.handleSearchCommand(args);
        return true;

      default:
        this.print(`Unknown command: /${command}`, 'red');
        this.print('Type /help for available commands', 'gray');
        return true;
    }
  }

  /**
   * Handle file commands
   */
  private async handleFileCommand(args: string[]): Promise<void> {
    if (args.length === 0) {
      this.print('Usage: /file <read|write|edit|list|search> [args...]', 'yellow');
      return;
    }

    const subcommand = args[0].toLowerCase();
    const subargs = args.slice(1);

    switch (subcommand) {
      case 'read':
        if (subargs.length === 0) {
          this.print('Usage: /file read <path>', 'yellow');
          return;
        }
        await this.readFile(subargs[0]);
        break;

      case 'list':
        const path = subargs[0] || '.';
        await this.listFiles(path);
        break;

      case 'search':
        if (subargs.length === 0) {
          this.print('Usage: /file search <query>', 'yellow');
          return;
        }
        await this.searchFiles(subargs.join(' '));
        break;

      default:
        this.print(`Unknown file subcommand: ${subcommand}`, 'red');
        this.print('Available: read, write, edit, list, search', 'gray');
    }
  }

  /**
   * Handle search commands
   */
  private async handleSearchCommand(args: string[]): Promise<void> {
    if (args.length === 0) {
      this.print('Usage: /search <query> or /search web <query>', 'yellow');
      return;
    }

    const query = args.join(' ');
    this.print(`\n🔍 Searching for: ${query}`, 'cyan');

    // Use the agent to search
    await this.processMessage(`Search for: ${query}`);
  }

  /**
   * Read file
   */
  private async readFile(path: string): Promise<void> {
    try {
      const resolvedPath = resolve(path);
      if (!existsSync(resolvedPath)) {
        this.print(`File not found: ${path}`, 'red');
        return;
      }

      const content = await readFile(resolvedPath, 'utf-8');
      const lines = content.split('\n');

      console.log('');
      this.print(`📄 ${path} (${lines.length} lines)`, 'cyan');
      this.print('─'.repeat(60), 'gray');
      console.log(content);
      this.print('─'.repeat(60), 'gray');
      console.log('');
    } catch (error) {
      this.print(`Error reading file: ${error instanceof Error ? error.message : String(error)}`, 'red');
    }
  }

  /**
   * List files
   */
  private async listFiles(path: string): Promise<void> {
    this.print(`\n📁 Listing files in: ${path}`, 'cyan');
    await this.processMessage(`List files in ${path}`);
  }

  /**
   * Search files
   */
  private async searchFiles(query: string): Promise<void> {
    this.print(`\n🔍 Searching files for: ${query}`, 'cyan');
    await this.processMessage(`Search for "${query}" in files`);
  }

  /**
   * Show agent status
   */
  private async showStatus(): Promise<void> {
    const status = this.agent.getStatus();
    const stats = status.statistics;

    console.log('');
    this.print('╭─────────────────────────────────────────────────────────────╮', 'cyan');
    this.print('│                       Agent Status                          │', 'cyan');
    this.print('╰─────────────────────────────────────────────────────────────╯', 'cyan');
    console.log('');
    console.log(`  State: ${colors.green}${status.state.currentState}${colors.reset}`);
    console.log(`  Messages: ${status.state.messageCount}`);
    console.log(`  Tasks Created: ${stats.totalTasksCreated}`);
    console.log(`  Tasks Completed: ${stats.totalTasksCompleted}`);
    console.log(`  Tool Executions: ${stats.totalToolExecutions}`);
    console.log(`  Uptime: ${this.formatUptime(stats.uptime)}`);
    console.log('');
  }

  /**
   * Show task queue
   */
  private async showTasks(): Promise<void> {
    const queueStatus = this.agent.getTaskQueueStatus();

    console.log('');
    this.print('╭─────────────────────────────────────────────────────────────╮', 'cyan');
    this.print('│                       Task Queue                            │', 'cyan');
    this.print('╰─────────────────────────────────────────────────────────────╯', 'cyan');
    console.log('');

    if (queueStatus.pendingTasks.length === 0 && queueStatus.inProgressTasks.length === 0) {
      this.print('  No active tasks', 'gray');
    } else {
      if (queueStatus.pendingTasks.length > 0) {
        this.print('  Pending:', 'yellow');
        queueStatus.pendingTasks.forEach((task, idx) => {
          const desc = task.description.substring(0, 50);
          console.log(`    ${idx + 1}. ${desc}`);
        });
      }

      if (queueStatus.inProgressTasks.length > 0) {
        console.log('');
        this.print('  In Progress:', 'yellow');
        queueStatus.inProgressTasks.forEach((task, idx) => {
          const desc = task.description.substring(0, 50);
          console.log(`    ${idx + 1}. ${desc}`);
        });
      }
    }

    console.log('');
    console.log(`  Total: ${queueStatus.statistics.total} | Pending: ${queueStatus.statistics.pending} | Completed: ${queueStatus.statistics.completed}`);
    console.log('');
  }

  /**
   * Show available tools
   */
  private async showTools(): Promise<void> {
    console.log('');
    this.print('╭─────────────────────────────────────────────────────────────╮', 'cyan');
    this.print('│                     Available Tools                         │', 'cyan');
    this.print('╰─────────────────────────────────────────────────────────────╯', 'cyan');
    console.log('');
    this.print('  Run a message to see tools in action!', 'gray');
    console.log('');
  }

  /**
   * Show current context
   */
  private showContext(): void {
    console.log('');
    this.print('╭─────────────────────────────────────────────────────────────╮', 'cyan');
    this.print('│                     Current Context                         │', 'cyan');
    this.print('╰─────────────────────────────────────────────────────────────╯', 'cyan');
    console.log('');

    if (this.contextFiles.size === 0) {
      this.print('  No files in context', 'gray');
    } else {
      this.print('  Referenced Files:', 'yellow');
      this.contextFiles.forEach((content, path) => {
        const lines = content.split('\n').length;
        console.log(`    • ${path} (${lines} lines)`);
      });
    }

    console.log('');
  }

  /**
   * Process a message with the agent
   */
  private async processMessage(input: string): Promise<void> {
    try {
      // Parse input
      const context = await this.processInput(input);

      // Display file references
      this.displayFileContext(context.fileReferences);

      // Build message with context
      const message = this.buildMessageWithContext(context.text, context.fileReferences);

      // Show processing indicator
      this.print('⚙️  Processing...', 'cyan');
      console.log('');

      // Process with agent
      const response = await this.agent.processMessage(message);

      // Display response
      this.print('╭─────────────────────────────────────────────────────────────╮', 'blue');
      this.print('│ 🤖 Assistant                                                │', 'blue');
      this.print('╰─────────────────────────────────────────────────────────────╯', 'blue');
      console.log('');
      console.log(response);
      console.log('');
      this.print('─'.repeat(65), 'gray');
      console.log('');

      // Show remaining tasks
      const queueStatus = this.agent.getTaskQueueStatus();
      if (queueStatus.statistics.pending > 0) {
        this.print(`📋 ${queueStatus.statistics.pending} task(s) remaining`, 'gray');
        console.log('');
      }

    } catch (error) {
      console.log('');
      this.print('❌ Error:', 'red');
      this.print(`   ${error instanceof Error ? error.message : String(error)}`, 'red');
      console.log('');
    }
  }

  /**
   * Format uptime
   */
  private formatUptime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    } else {
      return `${seconds}s`;
    }
  }

  /**
   * Run the CLI
   */
  async run(): Promise<void> {
    this.printHeader();

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    let isRunning = true;

    while (isRunning) {
      try {
        // Show appropriate prompt
        const prompt = this.inMultilineMode
          ? colors.gray + '│ ' + colors.reset
          : colors.green + '💬 ' + colors.reset;

        const line = await rl.question(prompt);

        // Check for empty line
        if (!line.trim() && !this.inMultilineMode) {
          continue;
        }

        // Check for multi-line delimiter
        if (line.trim() === '```') {
          if (this.inMultilineMode) {
            // End multi-line mode and process
            const fullInput = this.multilineBuffer.join('\n');
            this.multilineBuffer = [];
            this.inMultilineMode = false;

            if (fullInput.trim()) {
              await this.processMessage(fullInput);
            }
          } else {
            // Start multi-line mode
            this.inMultilineMode = true;
            this.print('╭─ Multi-line input (type ``` when done) ───────────────────╮', 'yellow');
          }
          continue;
        }

        // In multi-line mode, accumulate lines
        if (this.inMultilineMode) {
          this.multilineBuffer.push(line);
          continue;
        }

        // Handle slash commands
        if (line.trim().startsWith('/')) {
          const shouldContinue = await this.handleSlashCommand(line.trim());
          if (!shouldContinue) {
            isRunning = false;
            break;
          }
          continue;
        }

        // Regular message
        if (line.trim()) {
          await this.processMessage(line);
        }

      } catch (error) {
        if (error instanceof Error && error.message.includes('closed')) {
          break;
        }
        console.error('Error:', error);
      }
    }

    rl.close();
    console.log('');
  }
}

/**
 * Main function
 */
async function main() {
  console.log('🚀 Starting Claude Code-style CLI...\n');

  // Choose LLM provider
  const llmClient = new OpenRouterClient({
    model: 'minimax/minimax-m2:free',
    siteUrl: 'https://github.com/yourusername/claude-code-cli',
    siteName: 'Claude Code-style AI Agent',
  });

  // Alternative: Use OpenAI
  // const llmClient = new OpenAIClient('gpt-4o-mini');

  // Set up agent
  const context = new ConversationContext();
  const toolRegistry = createDefaultToolRegistry();
  const agent = new UnifiedAgent(llmClient, toolRegistry, context);

  // Run CLI
  const cli = new ClaudeCodeCLI(agent);
  await cli.run();
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n👋 Received interrupt signal. Goodbye!');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n👋 Received termination signal. Goodbye!');
  process.exit(0);
});

// Run
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
