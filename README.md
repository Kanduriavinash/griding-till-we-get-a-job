# griding-till-we-get-a-job

Normal tech students who are gonna work and learn like put all their efforts to upskill their life. It's just a start.

---

## Dashboard Overview

Live static web dashboard built for our 5-member group (**Avinash, Sharath, Nishanth, Sricharan, Rajamouli**) to track all 3 parallel tracks in one place — with **Light & Dark mode**, automatic GitHub sync, and zero backend servers.

- **Live Hosting Options:**
  - **Vercel (Fastest, 1 click):** Import `Kanduriavinash/griding-till-we-get-a-job` on Vercel (auto-detects Vite, zero config).
  - **GitHub Pages:** Open **Settings → Pages → Source → GitHub Actions**, create `.github/workflows/deploy.yml` directly in GitHub's web editor with:
    ```yaml
    name: Deploy to GitHub Pages
    on:
      push:
        branches: [main]
    permissions:
      contents: read
      pages: write
      id-token: write
    jobs:
      deploy:
        environment:
          name: github-pages
          url: ${{ steps.deployment.outputs.page_url }}
        runs-on: ubuntu-latest
        steps:
          - uses: actions/checkout@v4
          - uses: actions/setup-node@v4
            with:
              node-version: 22
              cache: npm
          - run: npm ci && npm run build
          - uses: actions/configure-pages@v5
          - uses: actions/upload-pages-artifact@v3
            with:
              path: dist
          - id: deployment
            uses: actions/deploy-pages@v4
    ```

### The 3 Parallel Tracks

1. **DSA Track (`228` Problems)**
   - **Beginner (`116` problems · Weeks 1–11)**, **Intermediate (`112` problems · Weeks 1–11)**, and **Advanced** (ready for custom additions).
   - Change any problem's status to **Solved** to update progress immediately.
   - Click any problem to add **Notes** and **Code** (in any language you choose), and **hover** over the Note/Code badge or teammate initials to preview them inline.
   - Switch between **My View** and **All Members View** to see everyone's progress side-by-side.

2. **Weekly Projects Track**
   - New project every week — starting with **Project #1: Building an LLM (From Scratch)** (`Coming Soon`).
   - Add weekly projects, manage tech stack tags, update status (`Coming Soon` / `In Progress` / `Completed`), and track milestones.

3. **Learning Lab (Manual Text Editor)**
   - Built-in Markdown editor to manually add and organize concepts, terminologies, AI/LLM topics, OS, DBMS, Networking, and System Design.
   - Supports **Write / Split / Read** modes, interactive checklists (`- [ ]`), subject tags, and per-member **Learned** tracking.

---

## Setup Guide for All 5 Members

1. **Collaborator Access:** Repo owner adds all 5 GitHub accounts under **Settings → Collaborators**.
2. **Open the Dashboard Link** and select your name under **Member** in the top bar.
3. **Connect GitHub Auto-Sync (1-time per browser):**
   - Click **Connect GitHub** in the top right.
   - Create a **Classic GitHub Token** (`https://github.com/settings/tokens/new?scopes=repo`) with the **`repo`** checkbox enabled *(or a Fine-Grained Token scoped to this repo with `Contents: Read and write`)*.
   - Paste the token once and click **Save & Sync**. Every Solved update, Note, Code snippet, Project update, and Learning note will automatically commit to `public/data/`.

---

## Local Development

```bash
npm install
npm run dev
```

Production build (`tsc -b && vite build`):

```bash
npm run build
```

All progress and notes are stored in `public/data/` (`dsa-problems.json`, `projects.json`, `learning-notes.json`, and per-member files under `public/data/members/` to prevent merge conflicts).
