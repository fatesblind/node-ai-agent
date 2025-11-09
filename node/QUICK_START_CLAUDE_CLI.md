# Quick Start: Claude Code-Style CLI ✨

## Run It Now! 🚀

```bash
cd /home/user/node-ai-agent/node
npm run claude
```

## What You Get

### 🎯 **Multi-Line Input**
```
💬 ```
╭─ Multi-line input (type ``` when done) ───────────────────╮
│ Please review this code and suggest improvements:
│
│ function calculateTotal(items) {
│   let total = 0;
│   for (let i = 0; i < items.length; i++) {
│     total += items[i].price;
│   }
│   return total;
│ }
│ ```
```

### 📎 **@ File References**
```
💬 Review @src/agents/unifiedAgent.ts for improvements

📎 Referenced Files:
  ✓ src/agents/unifiedAgent.ts (574 lines)
```

### ⚡ **Slash Commands**
```
/file read package.json          # Read file
/search TaskQueue                # Search code
/status                          # Agent status
/help                            # Show help
```

## Examples

### Example 1: Simple Question
```
💬 What is the purpose of the TaskQueue class?
```

### Example 2: Code Review
```
💬 Review @src/task-queue/taskQueue.ts
```

### Example 3: Multi-File Analysis
```
💬 Compare @src/agents/unifiedAgent.ts and @src/task-queue/taskQueue.ts
```

### Example 4: Multi-Line Code
````
💬 ```
╭─ Multi-line input (type ``` when done) ───────────────────╮
│ Fix this TypeScript error:
│
│ ```typescript
│ function process(data: any) {
│   return data.items.map(x => x.value);
│ }
│ ```
│
│ Error: Object is possibly 'undefined'
│ ```
````

### Example 5: File Operations
```
💬 /file read src/core/protocols.ts
💬 /file list src/
💬 /file search "TODO"
```

## Key Features

| Feature | Command | Example |
|---------|---------|---------|
| Multi-line | ` ``` ` | Start/end multi-line input |
| File ref | `@path` | `@src/app.ts` |
| Read file | `/file read` | `/file read package.json` |
| Search | `/search` | `/search TaskQueue` |
| List files | `/file list` | `/file list src/` |
| Status | `/status` | Show agent stats |
| Tasks | `/tasks` | Show task queue |
| Context | `/context` | Show referenced files |
| Help | `/help` | Show all commands |
| Exit | `/quit` | Exit CLI |

## Tips 💡

1. **Start simple** - Try a basic question first
2. **Use @** - Reference files for context
3. **Multi-line** - Use ` ``` ` for longer inputs
4. **Commands** - Explore with `/help`
5. **Context** - Check `/context` to see loaded files

## Troubleshooting

**Can't find file?**
- Use relative paths from your current directory
- Example: `@src/agents/unifiedAgent.ts`

**Multi-line not working?**
- Type exactly ` ``` ` (three backticks)
- Must be on its own line

**Command not found?**
- Commands start with `/`
- Type `/help` to see all commands

---

**Enjoy your Claude Code-style AI Agent!** 🎉
