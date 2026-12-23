# Viral Research Dashboard

**By Mikul Wing** · [Instagram](https://www.instagram.com/mikulwing) · [LinkedIn](https://www.linkedin.com/in/mikulwing/) · [GitHub](https://github.com/mikulwing/viral-research-dashboard)

A social media research agent and dashboard for your niche that you set up by talking to Claude.

![A weekly digest in the dashboard, showing sample data](screenshot.jpg)

## What it does
Finding out what is working in your niche usually means hours of scrolling. This plugin gathers a week of posts, scores each one against that account's own typical views, and turns the results into a dashboard page. Each weekly digest shows the top posts, the formats that repeat, accounts breaking out and sounds worth watching. You can open a top pick to see its hook, a breakdown, the transcript and why it worked.

It comes as two skills:

- **`build-viral-dashboard`** interviews you about your niche, audience and platforms, then builds the dashboard. Pick a preset theme or give it your brand book.
- **`gather-research`** collects each week's data and writes the digest.

## How it's built
- **Claude:** Claude Code, plugin, skills
- **Also uses:** Next.js, YouTube Data API, Reddit API. Optional: vidIQ or Apify for Instagram and TikTok, Whisper and FFmpeg for transcripts, Vercel for hosting.

## Try it
In Claude Code, run:

```
/plugin marketplace add mikulwing/viral-research-dashboard
/plugin install viral-research-dashboard
```

Then say "build me a viral research dashboard."

You need Node.js 18 or later. YouTube and Reddit research is free with your own API key or app. No paid service is required.

Prefer to copy the files? Put both folders from [`skill/`](skill/) into `~/.claude/skills/`. Keep them side by side, since they refer to each other. This copy leaves out the blank `.env.local.example` file, which you can get from the [full repo](https://github.com/mikulwing/viral-research-dashboard). The repo also has the latest version.

MIT licensed.

## Type
skill
