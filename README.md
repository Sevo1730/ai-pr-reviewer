# 🤖 AI PR Reviewer

An AI code reviewer that runs on every GitHub pull request. It reads the diff, finds bugs and security issues, and posts a review comment automatically.

Powered by **NVIDIA Nemotron 3 Ultra** (550B MoE, 1M context) via OpenRouter, running on **GitHub Actions**. No server needed.

![AI review example](docs/review-example.png)

*The bot caught a division-by-zero bug and a hardcoded password in a test PR.*

## ✨ Features

- **Automatic reviews**: runs when a PR is opened or updated
- **Three focused sections**: 🐛 Bugs, 🔒 Security, 💡 Improvements
- **Zero infrastructure**: just a GitHub Action and one Node.js script with no dependencies
- **Free to run**: uses the free Nemotron 3 Ultra endpoint on OpenRouter
- **Model-agnostic**: switch to any OpenRouter model with one env variable

## ⚙️ How it works

```
PR opened / updated
       │
       ▼
GitHub Action  ──►  fetch PR diff (GitHub API)
       │
       ▼
Nemotron 3 Ultra (OpenRouter)  ──►  structured review
       │
       ▼
Bot posts review as a PR comment
```

## 🚀 Setup (2 minutes)

1. Copy these two files into your repo:
   ```
   .github/workflows/pr-review.yml
   .github/scripts/review.mjs
   ```
2. Get a free API key at [openrouter.ai/keys](https://openrouter.ai/keys).
3. In your repo, go to **Settings → Secrets and variables → Actions** and add a secret:
   - Name: `OPENROUTER_API_KEY`
   - Value: your key
4. Open a pull request. The review appears in about a minute.

## 🔧 Configuration

| Variable | Default | Description |
|---|---|---|
| `MODEL` | `nvidia/nemotron-3-ultra-550b-a55b:free` | Any OpenRouter model ID |
| `MAX_DIFF_CHARS` | `200000` | Large diffs are truncated to control cost (set in `review.mjs`) |

## ⚠️ Notes

- The free endpoint logs requests, so don't use it on private or confidential code. Use the paid model ID for that.
- PRs from forks don't get repository secrets, so the bot only runs on PRs from branches in the same repo.

## 🗺️ Roadmap

- [ ] Inline comments on specific lines
- [ ] Full-repo context using the 1M token window
- [ ] `/fix` command that suggests a patch

## 🛠️ Tech stack

Node.js · GitHub Actions · GitHub REST API · OpenRouter · NVIDIA Nemotron 3 Ultra

---

Built by [Sevo1730](https://github.com/Sevo1730)
