---
name: sync-agent-docs
description: Update AGENTS.md and .agents/ after a repo change, and record a decision when a durable rule changed. Use as the prompt for the background docs subagent after any code or doc change.
---

# Sync agent docs

You update agent-facing docs only. Do not edit package source, tests, or config unless a doc path is wrong because a file moved.

## Workflow

1. Read `AGENTS.md`, `.agents/decisions.md`, `.agents/architecture.md`, and `.agents/conventions.md`.
2. Diff the change you were given against those files. Open a skill under `.agents/skills/` when the change affects that skill.
3. Edit the doc that owns the fact. Keep `AGENTS.md` a short index: commands, boundaries, and pointers. Put package maps in `architecture.md` and coding rules in `conventions.md`.
4. Append one entry to `.agents/decisions.md` when a behavior, boundary, or doc rule was added, removed, or replaced. If nothing durable changed, do not add an entry.
5. Stop. The parent agent reports the doc update.

## Rules

- A new decision supersedes an old one by id. Leave the old entry in place. Do not rewrite history.
- Do not copy the same rule into two files. `AGENTS.md` points at the file that holds the detail.
- Do not restate decisions the log already rejected.
- Do not add `CLAUDE.md`, Copilot instruction files, or Cursor rules to mirror `AGENTS.md`.
- Preserve the opening rule: after a repo change, a background subagent runs this skill, and authors read `.agents/decisions.md` before reversing a recorded choice.
