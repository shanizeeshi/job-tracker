# Push Job Tracker to GitHub – Step by Step

## Step 1: Git is already set up ✓

Your project already has a git repository (you're on branch `main`).  
Your `.gitignore` already excludes `node_modules` and `.env*` (so `.env.local` will not be pushed).  
**You can skip initializing and ignore changes.**

---

## Step 2: Stage and commit your code

In Terminal, from your project folder, run:

```bash
cd ~/Desktop/job-tracker
git add .
git status
```

`git status` should list the files that will be committed (you should **not** see `.env.local` or `node_modules`).

Then create your first commit:

```bash
git commit -m "Initial commit: Job Tracker app with Supabase, CRUD, filters, and notes"
```

---

## Step 3: Create a new repository on GitHub

1. Go to **https://github.com** and sign in.
2. Click the **+** (top right) → **New repository**.
3. **Repository name:** e.g. `job-tracker` (or any name you like).
4. **Description:** optional, e.g. "Track job applications and opportunities".
5. Leave **Public** selected.
6. **Do not** check "Add a README" or "Add .gitignore" (you already have code).
7. Click **Create repository**.

---

## Step 4: Connect your project and push

GitHub will show you "…or push an existing repository from the command line." Use those commands, but with your own username and repo name.

**Replace `YOUR_USERNAME` with your GitHub username and `job-tracker` with your repo name if different:**

```bash
cd ~/Desktop/job-tracker
git remote add origin https://github.com/YOUR_USERNAME/job-tracker.git
git branch -M main
git push -u origin main
```

Example: if your username is `zeeshanshaikh` and the repo is `job-tracker`:

```bash
git remote add origin https://github.com/zeeshanshaikh/job-tracker.git
git branch -M main
git push -u origin main
```

When you run `git push`, GitHub may ask you to sign in (browser or token). Follow the prompts.

---

## Done

After the push finishes, refresh the repository page on GitHub. You should see all your project files there, and **no** `.env.local` or `node_modules` (they are ignored).
