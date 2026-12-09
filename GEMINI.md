# Video Editor Kit: Gemini CLI and Antigravity

All instructions for this kit live in `AGENTS.md`, shared by every AI app. Follow it:

@AGENTS.md

## Gemini only

- Gemini only loads this folder's skills when the folder is trusted (answer **Trust folder** when asked, or
  `/permissions`).
- Skills: setup links `.claude/skills/` as `.agents/skills/`, which Gemini CLI and Antigravity read. If `/skills list`
  shows none, Agent Skills may be turned off in your Gemini CLI settings; you can still open
  `.claude/skills/<name>/SKILL.md` and follow it.
- Higgsfield and ElevenLabs connect as MCP servers in `~/.gemini/settings.json` (`mcpServers`) or with
  `gemini mcp add`.
