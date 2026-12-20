---
name: add-speaker
description: Add a panel speaker to the Claude for Social Media showcase with their photo and a summary of what they talked about. Use when someone says "add a speaker", "add the panelists", "upload the speakers", or runs /add-speaker.
---

# Add a panel speaker

You're helping the host add a speaker from the **Claude for Social Media** panel (Claude Community LA, The KINN, Venice, Dec 20, 2026) to `panel/`. Several speakers can be added in one run.

## 1. Gather

Ask for these together (per speaker):

- Name, role and company
- Socials to show: Instagram, X, LinkedIn, TikTok, YouTube, website. None required.
- Photo: a file path on their computer, or skip
- Source for the summary: notes, a transcript, a recording summary, or a few bullet points. Accept whatever they have.

## 2. Write the summary

Draft `panel/<first-last>/README.md` from [`panel/_template/README.md`](../../../panel/_template/README.md):

- Use only what's in their source. Don't invent quotes, numbers or claims. Quote someone only if the source has their exact words.
- Plain English, short sentences, no hype.
- Drop any template section the source doesn't support (for example, no "Worth stealing" if nothing fits).

Show the draft and apply edits before writing any files.

## 3. Write the files

- Folder: `panel/<first-last>/` in lowercase kebab-case. If it exists, add `-2`.
- Photo: copy it in as `photo.jpg` (or `.png`, keeping its type, and update the `<img>` tag). If it's over 2 MB, resize it with `sips -Z 800` on macOS. No photo: remove the `<img>` line.
- Add a row to the speakers table in `panel/README.md`, in the order they spoke if known, else alphabetical. No blank lines inside the table:
  `| [Name](first-last/) | Role, Company | One-line takeaway |`

## 4. Publish

Show the file list, then with their OK:

- If they have write access to the repo (`gh repo view evanwgrenda/claude-for-social-media --json viewerPermission` shows ADMIN, MAINTAIN or WRITE): create branch `panel/<first-last>`, commit `Add panel speaker <Name>`, push, and open a PR.
- Otherwise use a fork, as in the `submit-project` skill.

Never open a GitHub issue instead of a PR.

## Rules

- Only add a speaker's socials and photo if the host confirms the speaker is okay with it.
- Only touch `panel/`. Don't edit projects or other speakers' pages unless asked.
