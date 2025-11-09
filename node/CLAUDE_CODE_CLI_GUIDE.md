# Claude Code-Style CLI Guide

This guide shows you how to use the new **Claude Code-inspired CLI** for the AI Agent.

## 🚀 Quick Start

```bash
npm run claude
```

## ✨ Features

### 1. **Multi-Line Input**
Type ` ``` ` to start multi-line input, add your content, then type ` ``` ` again to send:

```
💬 ```
╭─ Multi-line input (type ``` when done) ───────────────────╮
│ Please review this code:
│
│ function processData(items) {
│   return items.map(x => x * 2);
│ }
│ ```
```

### 2. **@ File References**
Reference files directly in your messages using `@filename`:

```
💬 Review @src/agents/unifiedAgent.ts for potential improvements

📎 Referenced Files:
  ✓ src/agents/unifiedAgent.ts (574 lines)
```

The CLI automatically:
- ✅ Reads the file content
- ✅ Includes it in the context
- ✅ Shows file statistics
- ✅ Handles errors gracefully

### 3. **Slash Commands**

#### File Operations
```bash
/file read src/example.ts        # Read and display file
/file list src/                  # List files in directory
/file search "TODO"              # Search for text in files
```

#### Search
```bash
/search TaskQueue                # Search in codebase
/search web "TypeScript patterns" # Web search (if available)
```

#### Agent Management
```bash
/status                          # Show agent status
/tasks                           # Show task queue
/tools                           # List available tools
/context                         # Show current file context
/clear                           # Clear screen
/reset                           # Reset agent state
```

#### System
```bash
/help                            # Show help
/quit or /exit                   # Exit CLI
```

## 💡 Usage Examples

### Example 1: Code Review with File Reference

```
💬 Please review @src/task-queue/taskQueue.ts and suggest improvements

📎 Referenced Files:
  ✓ src/task-queue/taskQueue.ts (746 lines)

⚙️  Processing...

╭─────────────────────────────────────────────────────────────╮
│ 🤖 Assistant                                                │
╰─────────────────────────────────────────────────────────────╯

I've reviewed the TaskQueue implementation. Here are my suggestions:

1. **Add Circular Dependency Detection**
   The current implementation doesn't check for circular dependencies...

2. **Type Safety Improvements**
   Consider using type guards for metadata validation...

[... full response ...]
```

### Example 2: Multi-Line Code Analysis

```
💬 ```
╭─ Multi-line input (type ``` when done) ───────────────────╮
│ Analyze this code for performance issues:
│
│ function processLargeArray(data) {
│   const results = [];
│   for (let i = 0; i < data.length; i++) {
│     for (let j = 0; j < data.length; j++) {
│       results.push(data[i] + data[j]);
│     }
│   }
│   return results;
│ }
│
│ What's the time complexity and how can I optimize it?
│ ```

⚙️  Processing...

╭─────────────────────────────────────────────────────────────╮
│ 🤖 Assistant                                                │
╰─────────────────────────────────────────────────────────────╯

**Time Complexity Analysis:**
Current: O(n²) - This has nested loops over the same array...

**Optimization Suggestions:**
1. Use a more efficient algorithm...
[... detailed response ...]
```

### Example 3: Multiple File References

```
💬 Compare the architecture of @src/agents/unifiedAgent.ts and @src/task-queue/taskQueue.ts

📎 Referenced Files:
  ✓ src/agents/unifiedAgent.ts (574 lines)
  ✓ src/task-queue/taskQueue.ts (746 lines)

⚙️  Processing...

[Agent processes both files and provides comparison]
```

### Example 4: File Commands

```
💬 /file read src/core/protocols.ts

📄 src/core/protocols.ts (45 lines)
────────────────────────────────────────────────────────────
/**
 * Core protocols and interfaces
 */
export interface Tool {
  name: string;
  description: string;
  ...
}
────────────────────────────────────────────────────────────
```

### Example 5: Search in Codebase

```
💬 /search WorkType

🔍 Searching for: WorkType

[Agent searches and returns results]
```

### Example 6: Check Status

```
💬 /status

╭─────────────────────────────────────────────────────────────╮
│                       Agent Status                          │
╰─────────────────────────────────────────────────────────────╯

  State: idle
  Messages: 12
  Tasks Created: 15
  Tasks Completed: 15
  Tool Executions: 28
  Uptime: 5m 32s
```

## 🎨 Visual Features

### Color-Coded Output
- 🟦 **Cyan**: Headings and system messages
- 🟩 **Green**: Success messages and assistant responses
- 🟨 **Yellow**: Warnings and tips
- 🟥 **Red**: Errors
- **Gray**: Dimmed text for secondary information

### Clean Formatting
- Boxed sections for clear visual separation
- File context display before processing
- Progress indicators during processing
- Formatted responses with proper spacing

## 🔧 Advanced Usage

### Combining Features

You can combine multiple features in one message:

```
💬 ```
╭─ Multi-line input (type ``` when done) ───────────────────╮
│ I'm working on improving the agent architecture.
│
│ Current files:
│ - @src/agents/unifiedAgent.ts
│ - @src/state-machine/stateMachine.ts
│
│ Questions:
│ 1. How can I improve state management?
│ 2. Should I add more states?
│ 3. Any performance concerns?
│ ```
```

### Context Persistence

Files referenced with `@` are added to context and can be viewed:

```
💬 /context

╭─────────────────────────────────────────────────────────────╮
│                     Current Context                         │
╰─────────────────────────────────────────────────────────────╯

  Referenced Files:
    • src/agents/unifiedAgent.ts (574 lines)
    • src/state-machine/stateMachine.ts (406 lines)
```

## 🆚 Comparison with Other CLIs

| Feature | Basic CLI | Custom CLI | **Claude Code CLI** |
|---------|-----------|------------|---------------------|
| Single-line input | ✅ | ✅ | ✅ |
| Multi-line input | ❌ | Via Enter | **```delimiter** |
| File references | ❌ | Manual | **@filename** |
| Slash commands | Basic | Some | **Comprehensive** |
| File context | ❌ | ❌ | **✅ Automatic** |
| Visual feedback | Basic | Better | **Best** |
| Progress indicators | ❌ | ❌ | **✅** |
| Color coding | Basic | Better | **Enhanced** |

## 💡 Tips & Tricks

### 1. **Quick File Preview**
```bash
/file read package.json
```

### 2. **Search Then Reference**
```bash
# First search
/search TaskPriority

# Then reference in your question
💬 How is @src/task-queue/taskQueue.ts using TaskPriority?
```

### 3. **Multi-File Analysis**
```bash
💬 Analyze the relationship between @src/agents/unifiedAgent.ts, @src/task-queue/taskQueue.ts, and @src/state-machine/stateMachine.ts
```

### 4. **Incremental Context Building**
```bash
💬 Review @src/core/workTypeClassifier.ts
# After getting response...
💬 Now compare it with @src/core/roleInstructionGenerator.ts
```

### 5. **Formatted Code Blocks**
Use multi-line mode for better code formatting:
````
💬 ```
╭─ Multi-line input (type ``` when done) ───────────────────╮
│ Fix this function:
│
│ ```typescript
│ function broken(x: any) {
│   return x.value.map(v => v * 2);
│ }
│ ```
│ ```
````

## 🐛 Troubleshooting

### File Not Found
If you get "File not found" errors:
- Check the file path is correct
- Use relative paths from your current directory
- Paths are resolved from where you run the CLI

### Multi-line Not Working
- Make sure you type exactly ` ``` ` (three backticks)
- The delimiter must be on its own line
- Type ` ``` ` again to close and send

### Commands Not Working
- All commands must start with `/`
- Commands are case-insensitive
- Type `/help` to see all available commands

## 🚀 Next Steps

1. Try the basic examples above
2. Reference your own project files with `@`
3. Experiment with multi-line input for complex queries
4. Use `/status` and `/tasks` to monitor the agent
5. Combine features for powerful workflows

## 📚 Related Documentation

- [README_ENHANCED.md](./README_ENHANCED.md) - Enhanced agent features
- [UNIFIED_AGENT.md](./UNIFIED_AGENT.md) - Unified agent architecture
- [ENHANCED_AGENT_SUMMARY.md](./ENHANCED_AGENT_SUMMARY.md) - Work type classification

---

**Enjoy your Claude Code-style AI Agent CLI!** 🎉
