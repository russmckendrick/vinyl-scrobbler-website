# vinyl-scrobbler.app

The website for [Vinyl Scrobbler](https://github.com/russmckendrick/vinyl-scrobbler), the Mac app that scrobbles your records to Last.fm. It is built with [Astro](https://astro.build) and comes out as plain files.

## Working on it

You need Node 22.23.4 or later, and [pnpm](https://pnpm.io).

```bash
pnpm install
```

```bash
pnpm dev
```

`pnpm build` checks the types and writes the site to `dist/`. `pnpm preview` shows what it wrote.

## Where things are

| | |
|---|---|
| `src/pages/index.astro` | The home page |
| `src/content/docs/` | The docs, a file for each section, in the order of their numbers |
| `src/content/pages/privacy-policy.md` | The privacy policy. The app's repository has a copy, so change both |
| `src/styles/global.css` | The colours, by day and by night. They are the app's own. The site is dark until somebody presses the switch |
| `src/scripts/grooves.ts` | The lines, worked out in the same way as the app's |
| `src/components/Mark.astro` | The logo. The app's icon is the same drawing, made by its `scripts/icons.py` |
| `src/assets/logos/` | Other companies' artwork: see below |

## Pictures of the app

They are the app's own drawings of itself, from its tests. To bring them up to date, in the app's folder:

```bash
VINYL_SNAPSHOTS=target/site-pictures cargo test --test snapshots
```

```bash
VINYL_APP_STORE=target/app-store cargo test --test snapshots
```

and then here:

```bash
node scripts/pictures.mjs ../vinyl-scrobbler
```

## Other companies' logos

None of these is ours to redraw, recolour or crop. Keep each one small, and beside what it does.

- **The Mac App Store badge** is from Apple's marketing tools: black on a light page, white on a dark one. Its [rules](https://developer.apple.com/app-store/marketing/guidelines/) ask for a height of 40 pixels at least, and clear space of a quarter of that.
- **Shazam** is the version for dark backgrounds. The rules are in Apple's [Apple Music Identity Guidelines](https://marketing.services.apple/apple-music-identity-guidelines), part 5.
- **Discogs** allows its mark for saying truthfully what an app works with, but not as the most prominent thing on the page: see its [policy](https://support.discogs.com/hc/en-us/articles/360009207054-Application-Name-and-Description-Policy).
- **Last.fm** asks for its written approval first, in part 7 of its [API terms](https://www.last.fm/api/tos). To take the logo off the home page, remove `by: 'lastfm'` from `src/pages/index.astro`.

The credit lines and Discogs' notice in the footer have to stay.

## Putting it online

The host builds the site with `pnpm build` and serves `dist`. The site that came before was made with Hugo and served `public`, so a host that was set up for that has to be told.
