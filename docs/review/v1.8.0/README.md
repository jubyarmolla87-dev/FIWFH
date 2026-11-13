# v1.8.0 visual review set

Screenshots taken during the 1.8.0 release cycle, from the local production build
(`npm run build` + `astro preview`), at 1440 px unless the filename says otherwise.

| File | What it shows |
|---|---|
| `home-1440.png` | Full homepage, light theme, mixed language mode |
| `home-390.png` | Full homepage on a 390 px phone |
| `header-1440.png` | Header with the flat 10-link row and the profile action button |
| `header-1100.png` | Header at 1100 px, where the "More" disclosure replaces the overflow links |
| `header-390.png` | Header on a phone, menu closed |
| `community-1440.png` | `/community/` with the two "coming soon" channel cards |
| `profile-1440.png` | `/profile/` with the "no login exists" notice |
| `job-canada-1440.png` | A real published job (Bliss baker) showing eligibility and qualification with the quoted source wording |
| `jobs-1440.png` | Jobs directory with the new qualification and "verified only" filters |
| `country-canada-1440.png` | Canada country page (a country added in 1.8.0) |
| `region-north-america-1440.png` | A new region page, which renders the navy globe panel because it has no photograph yet |
| `guide-canada-1440.png` | Guide 11, "How to read a Canada Job Bank posting" |
| `guides-en-1440.png` | English guides index after the "Bengali only" badge fix |

These are review artefacts, not test fixtures. The automated renders live in
`docs/screenshots/` and are produced by `npm run qa:visual`.
