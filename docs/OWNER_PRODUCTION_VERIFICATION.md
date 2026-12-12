# FIWFH — Owner production verification guide

Use this after the release is live. Automated QA cannot sign in with your real
Google account, so the authenticated steps below are **owner-only manual
checks**. Everything else passed automated local QA before release.

## Automated checks already run (not repeated here)

`npm test` 168/168 · `npm run check` 0 diagnostics · `npm run build` 395 pages ·
`check:links` 0 problems · `qa:apply` 323/323 · `qa:interaction` 70/70 ·
`qa:account` 216/216 · `qa:visual` 190 renders / 0 problems · `qa:cross` 66
renders + 33 checks / 0 problems · `qa:analytics` 40/40.

## Manual steps

1. **Google sign-in** — open `https://fiwfhly.cv/profile/`, choose
   *Continue with Google*, complete the Google consent, and confirm the card
   shows your name, email and picture with no error.
2. **Edit display name** — change the name in the form and save. Reload and
   confirm it persisted. The email must not be editable.
3. **Save a job** — open any real job and click *Save*. Confirm the button
   becomes *Saved* and a toast appears. Click again to unsave.
4. **Favorite** — click *Favorite* on another job; confirm it becomes
   *Favorited* and appears only in Favorites, not in Saved Jobs.
5. **Preferences** — open `/preferences/`, select countries and occupations,
   save, reload, and confirm the selection is restored.
   Site language still changes only via the ENG / BN control.
6. **Dashboard** — open `/dashboard/`; confirm your profile summary, saved
   jobs, favorites and preferences match what you set.
7. **Refresh persistence** — reload saved/favorites/preferences pages and
   confirm all data remains. Check the storage note says
   *Storage: cloud (Firestore)*.
8. **Second device** — sign in on a second signed-in browser/device and confirm
   the same saved jobs, favorites and preferences appear. This is the only way
   to verify cross-device sync; do not claim it before this step.
9. **Firebase users** — Firebase Console → `fiwfh-e4486` →
   **Authentication → Users**. Confirm your account with UID, email and
   `google.com` provider.
10. **Firestore document** — Firebase Console → `fiwfh-e4486` →
    **Firestore Database → Data → `(default)` → `users` → your UID**. Confirm
    fields `uid`, `savedJobs`, `favoriteJobs`, `preferences`, `career`,
    `notifications`, `updatedAt`, and that no other UID's data is visible.
11. **GA4 Realtime** — GA4 property for `G-MH19HFP8FF` → **Admin → Data Streams**
    (web stream created for `fiwfh.vercel.app`; events from the primary
    `fiwfhly.cv` land in the same property), then **Realtime/DebugView**. Open a few
    public pages and confirm `page_view` events arrive. Allow several minutes.
    Confirm **no** GA4 request on signed-in private account pages.
12. **Community links** — open `/community/` and `/bn/community/`. Confirm all
    four official links open the exact destinations below in a new tab:
    - `https://t.me/fiwfhofficial`
    - `https://t.me/+VO3bXku2SJVkYTll`
    - `https://whatsapp.com/channel/0029VbBfaxCKLaHuPjNQ1y1z`
    - `https://chat.whatsapp.com/EpXnt44iyCR5sRRqJ9zhD3`
13. **Sign out** — use *Log out* on `/profile/`; confirm the header returns to
    *Sign in*, private pages show a sign-in prompt and no private data, then
    sign in again without a reload and confirm the header becomes *My Profile*
    and data reappears.
14. **Welcome modal** — in a fresh browser profile, open the homepage and
    confirm the single Welcome dialog appears in the site language with
    *Continue with Google* and *Explore without signing in*. Close it with the
    X or Escape, reload and navigate: it must not reappear automatically.
    Clicking *Sign in* in the header must open the same dialog again. Confirm
    no dialog appears while signed in or on private account pages. Public job
    pages must remain fully usable after choosing *Explore without signing in*.
15. **Theme** — on `/profile/`, switch to Dark Mode and confirm every page
    (home, jobs, community, guides, account pages, EN and BN) is dark. Reload and
    navigate to confirm persistence, then switch back to Light Mode and confirm
    the whole site returns to light. A new browser must start in Light Mode.
16. **Account Hub and light theme** — confirm `/profile/` shows the summary
    panel, sidebar navigation and destination cards; *Edit Profile* focuses the
    name field. Confirm every page is light, with no moon/sun toggle, even after
    a reload and with the operating system set to dark. Confirm the search icon
    is visible at 320, 360, 390 and 430 px.

## Remaining decision for the owner

GA4 privacy/consent review is still open. No consent banner was added. Decide
whether a consent mechanism is required for your audience and jurisdictions.
Do not treat the tag alone as legal compliance.
