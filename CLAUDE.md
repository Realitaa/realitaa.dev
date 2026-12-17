# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

All shared rules live in `AGENTS.md`, imported above. Add new project rules there, and keep this file for Claude Code specifics only.

## Claude Code

- Invoke the skills named in `AGENTS.md` with the Skill tool. `.claude/skills/` symlinks to `.agents/skills/`, so edit or update skills in one place only.

### Subagents

- Use subagents with model `haiku` (Haiku 5.5, `claude-haiku-5-5`) for all Agent tool invocations.
- Delegate extensive code searches, cross-file investigations, root-cause analysis of errors or logs, and diff reviews to subagents.
- Ask the subagent to return a concise report of the findings: exact file and symbol paths, and actionable next steps. Don't request a raw file dump.
- You can use the `context-mode` tool to get the context from the results of the tool calling to make it more concise.
