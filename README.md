# Hema Shree — Portfolio (React + Vite + Supabase)

Visitors see a fast static-looking site. You sign in at `/#/admin` to add/delete projects and certificates (with image upload) — no code changes needed.

## 1. Run locally
```
npm install
npm run dev
```
Without Supabase, the site shows the default content from `src/data.js`.

## 2. Turn on the admin (free, ~5 min)
1. Create a project at supabase.com.
2. SQL Editor → paste `supabase/setup.sql` → Run.
3. Authentication → Users → **Add user** (your email + password). Then Authentication → Sign In / Providers → turn **off** "Allow new users to sign up" so only you can edit.
4. Project Settings → API → copy the URL and the `anon` public key.
5. `cp .env.example .env` and paste them in. Restart `npm run dev`, open `http://localhost:5173/#/admin`.

## 3. Add your artwork
Drop images into `public/images/` with these names (any size; ~1920×1080 works well):
`hero.jpg  story.jpg  projects.jpg  skills.jpg  certs.jpg  contact.jpg`
Until you add them, a glowing gradient is used. Generate them with any AI image tool using prompts like "dark red cinematic 80s small-town night, girl with backpack, stormy sky".

## 4. Deploy (Vercel or Netlify, free)
Push to GitHub, import the repo, and add the two `VITE_SUPABASE_*` variables in the host's settings. Build command `npm run build`, output `dist`.

## Edit text
Name, bio, skills, links and email are in `src/data.js`.
