// AI PR Reviewer — Nemotron 3 Ultra (OpenRouter) ашиглан PR-ийг review хийнэ
const { GITHUB_TOKEN, OPENROUTER_API_KEY, PR_NUMBER, REPO } = process.env;
const MODEL = process.env.MODEL || "nvidia/nemotron-3-ultra-550b-a55b:free";
const MAX_DIFF_CHARS = 200_000; // ~50k token, зардлаа хянах

if (!GITHUB_TOKEN || !OPENROUTER_API_KEY || !PR_NUMBER || !REPO) {
  console.error("Missing env: GITHUB_TOKEN, OPENROUTER_API_KEY, PR_NUMBER, REPO");
  process.exit(1);
}

const gh = (path, opts = {}) =>
  fetch(`https://api.github.com/repos/${REPO}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...opts.headers,
    },
  });

// 1) PR-ийн diff татах
const diffRes = await gh(`/pulls/${PR_NUMBER}`, {
  headers: { Accept: "application/vnd.github.v3.diff" },
});
if (!diffRes.ok) throw new Error(`Diff fetch failed: ${diffRes.status}`);

let diff = await diffRes.text();
if (!diff.trim()) {
  console.log("Diff хоосон байна, review хийх зүйлгүй.");
  process.exit(0);
}
if (diff.length > MAX_DIFF_CHARS) {
  diff = diff.slice(0, MAX_DIFF_CHARS) + "\n\n... (diff truncated)";
}

// 2) Nemotron 3 Ultra-аас review авах
const SYSTEM_PROMPT = `You are a senior code reviewer. Review the git diff below.
Be concise and specific. Reference file names and line context.
Respond in Markdown with exactly these sections:

### 🐛 Bugs
### 🔒 Security
### 💡 Improvements

Under each section use short bullet points. If a section has nothing important, write "None found."
Do not praise the code or repeat the diff.`;

const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: diff },
    ],
  }),
});

const data = await aiRes.json();
if (!aiRes.ok) {
  throw new Error(`OpenRouter error ${aiRes.status}: ${JSON.stringify(data)}`);
}

let review = data.choices?.[0]?.message?.content ?? "";
review = review.replace(/<think>[\s\S]*?<\/think>/g, "").trim(); // reasoning хэсгийг хасах
if (!review) throw new Error("Model хоосон хариу буцаалаа.");

// 3) PR дээр comment бичих
const body = `## 🤖 AI Code Review\n\n${review}\n\n<sub>Model: \`${MODEL}\`</sub>`;
const commentRes = await gh(`/issues/${PR_NUMBER}/comments`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ body }),
});
if (!commentRes.ok) throw new Error(`Comment failed: ${commentRes.status}`);

console.log("✅ Review posted!");
