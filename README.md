# Birthday Mystery Claw Machine

A responsive React birthday surprise with a Singapore-time countdown, a clickable capsule machine, one saved capsule per Singapore calendar day, a local collection, and a scheduled birthday reveal.

## Personalise it

Open `src/config.js` and edit:

- `birthday`: month and day. The date repeats each year.
- `timezone`: set to `Asia/Singapore` for the requested birthday and daily reset logic.
- `finalReveal`: 24-hour local time on the birthday (defaults to 22:00 / 10 PM).
- `recipientName`, `unlockMessage`, and `finalMessage`.
- `capsules`: the capsule colours, emoji and messages.

The countdown unlocks at 12:00 AM Singapore time on the birthday. The final reveal appears at the configured time that day. The final screen stays visible after the reveal until the next yearly countdown cycle.

To try the machine before the birthday, add `?preview=1` to the live site URL. Preview progress is stored separately and has a **Reset demo** button. Add `?preview=final` to view the final reveal screen.

## Run locally

Install Node.js 20 or newer, then from this folder run:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To create a production build locally, run `npm run build`; the generated site is in `dist/`.

## Publish for free with GitHub Pages

1. Create a **public** GitHub repository and upload this project to its `main` branch.
2. In the repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**.
3. The included workflow builds and publishes the site whenever you push to `main`. GitHub shows the public URL under **Settings → Pages** after its first successful run.

The Vite config uses relative asset paths, so the site works at the repository's `github.io/<repository>` URL. A custom domain is optional.

## Progress and privacy

Capsule history is stored in the visitor's browser with `localStorage`. It persists across refreshes on that browser, but does not sync to another device and can be cleared by clearing browser data. Daily attempt keys use the calendar date in `Asia/Singapore`, regardless of the visitor's device timezone.

GitHub Pages serves a static site. The final message is hidden in the page before its reveal time, but the site configuration is public and can be inspected by visitors. Do not put sensitive or genuinely secret information in the capsule messages or final reveal. Secure server-side secrecy would require a backend.
