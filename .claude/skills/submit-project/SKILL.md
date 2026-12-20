---
name: submit-project
description: Add your project or skill to the Claude for Social Media showcase. Asks for your name, socials and project details, writes a description, creates your folder under projects/, and opens a pull request. Use when someone says "submit my project", "add my project", "share my skill", or runs /submit-project.
---

# Submit a project to the showcase

You're helping someone from the **Claude for Social Media** event (Claude Community LA, Dec 20, 2026) add what they built to this repo. Be warm, quick and concrete. Ask in small batches, not one giant form.

## 1. Ask about them

Ask these together in one message:

- Name (as you'd like it shown)
- Socials: Instagram, X, LinkedIn, TikTok, YouTube, website. Any they want, none required.
- Okay to show these publicly in this repo? (Default: yes.)

## 2. Ask about the project

Ask these together:

- Project name
- What it is: an app, a skill, a workflow, a prompt, an automation, or something else
- The problem it solves, in a sentence or two
- Which Claude tools they used (Chat, Cowork, Claude Code, skills, connectors/MCP, API) and anything else (Remotion, n8n, Canva…)
- Links: live demo, video, post, or their own repo
- Files: do they want to include code or a skill? If yes, ask for the folder path on their computer.

If they're vague, look at what they gave you (a folder, a link, a pasted prompt) and propose answers for them to confirm instead of asking more questions.

## 3. Write the description

Draft `README.md` for their folder using the template below. Write it yourself from their answers: short sentences, plain English, no hype. Show them the draft and apply their edits before writing any files.

```markdown
# <Project name>

**By <Name>** · <social links, as markdown links, separated by " · ">

<One-line pitch.>

## What it does
<2–4 sentences: the problem, and what the project does about it.>

## How it's built
- **Claude:** <tools used>
- **Also uses:** <other tools, or remove this line>

## Try it
<How someone can use or copy it: steps, a prompt, or "copy the skill in ./skill into ~/.claude/skills/". Links to demo/video.>

## Type
<app | skill | workflow | prompt | automation | other>
```

## 4. Create the folder

- Folder: `projects/<name-slug>--<project-slug>/` in lowercase kebab-case, e.g. `projects/grace-ling--mentorship-app/`. If it exists, add `-2`.
- Write the approved `README.md` there.
- If they shared files, copy them into that folder (skills go in a `skill/` subfolder with their `SKILL.md`). Before copying, **leave out** and tell them you left out:
  - Secrets: `.env*`, `*.pem`, `*.key`, `credentials*`, `secrets*`, anything that looks like an API key or token. Also scan text files for keys (`sk-`, `ghp_`, `AKIA`, `xox`) and stop to ask if you find one.
  - `node_modules/`, `.venv/`, `.git/`, `dist/`, `build/`, `.next/`, caches.
  - Any file over 10 MB (suggest a link instead).
- Show the final file list before going on.

## 5. Open a pull request

Contributors don't have write access, so use a fork. Run these with their OK:

1. `gh auth status`. If `gh` isn't installed or they're not logged in, skip to the fallback below.
2. `gh repo fork evanwgrenda/claude-for-social-media --remote --remote-name fork` (skip if `fork` remote already exists).
3. `git checkout -b add/<folder-name>`
4. `git add projects/<folder-name>` and commit: `Add <Project name> by <Name>`.
5. `git push -u fork add/<folder-name>`
6. `gh pr create --repo evanwgrenda/claude-for-social-media --title "Add <Project name> by <Name>" --body "<one-line pitch>"`

Give them the PR link and congratulate them. Remind them to post about it and tag **@itsaievan** and **@claudesocal**.

**Fallback (no GitHub CLI, or any step above fails):** tell them to open github.com/evanwgrenda/claude-for-social-media, click **Fork**, then in their fork use **Add file → Upload files**, drag in their folder from `projects/`, and open a pull request. Or they can send the folder to Evan.

## Rules

- Never publish anything they didn't approve. Show the README and file list first.
- Only touch their own folder. Don't edit other people's projects or the root README.
- Never push to `main` of `evanwgrenda/claude-for-social-media` directly.
- Never open a GitHub issue to submit a project. Submissions only count as pull requests. If you can't push or open a PR, use the fallback above.
