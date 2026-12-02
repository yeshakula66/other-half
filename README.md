# OTHER HALF — long-distance virtual photobooth

Person A takes four photos and sends a link. Person B opens it later, takes four photos, and both get one combined photo strip (A on the left, B on the right), generated with Canvas.

**Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind 3 · Framer Motion · Supabase (Postgres + Storage).

## Folder structure
```
src/app/                 layout, landing route (/), invitation route (/join/[token])
src/components/          LandingPage, Room (state router), CameraView, Countdown, PhotoCapture,
                         PhotoPreview, PhotoStrip, ShareLink, JoinSession, WaitingScreen,
                         SessionStatus, MergePhotos, DownloadStrip
src/hooks/               useCamera (getUserMedia), useSession (polling + refresh on focus)
src/lib/                 supabase client, api (RPC + uploads), strip (Canvas renderer), identity, types
supabase/migrations/     0001_init.sql (tables, indexes, RLS, functions, storage bucket + policy)
```

## How security works
- Tables have RLS enabled **with no policies**, so the publishable key cannot read or write them directly.
- All access goes through `SECURITY DEFINER` functions. Reading a session needs its random 40‑char token (`room_code`); saving photos needs a per‑participant secret that is never returned by `get_session`.
- Only one guest can join; a stale, unfinished guest slot frees up after 30 minutes.
- Storage bucket `photos` is public‑read with unguessable paths (`sessionId/participantId/...`); uploads are only allowed into sessions that are still open. Anyone with the link can see that session's photos — this is by design for sharing.
- No service‑role key is used anywhere.
- Updates use polling (5s + on focus/online) instead of Realtime, because RLS blocks direct table subscriptions.

## Setup
1. **Supabase project:** create one at supabase.com.
2. **Migration:** SQL Editor → paste `supabase/migrations/0001_init.sql` → Run (or `supabase db push` with the CLI).
3. **Storage:** the migration creates the public `photos` bucket (JPEG only, 3 MB limit) and its insert policy. Check Storage → `photos` exists.
4. **Env vars:** copy `.env.example` to `.env.local`; fill `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (Project Settings → API; use the publishable/anon key).
5. **Run locally:** `npm install && npm run dev` → http://localhost:3000 (camera works on localhost; phones need https).
6. **GitHub:** `git init && git add . && git commit -m "OTHER HALF" && git remote add origin <repo-url> && git push -u origin main`
7. **Vercel:** Add New → Project → import the repo → add the two env vars (and optionally `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`) → Deploy.
8. **Test live:** open the site on your phone, take your half, copy the link, open it in a private window/another device as Person B.

## Optional cleanup
Expired sessions and their files stay in the database. To purge them, enable `pg_cron` and delete rows from `sessions` where `expires_at < now()`; remove the matching files from the `photos` bucket.

## Known limits
- Identity ("which half am I") is remembered per device in localStorage; the data itself lives in Supabase. If Person A opens the link on a different device before Person B finishes, it looks like a guest invite.
- Rear camera and camera switching depend on the device exposing more than one camera.
