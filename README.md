# AuthForgeCC/.github

The organization profile for [AuthForge](https://authforge.cc) on GitHub. `profile/README.md` is what [github.com/AuthForgeCC](https://github.com/AuthForgeCC) shows above the repository list. GitHub only shows it while this repository is public and named `.github`.

## Editing

Change `profile/README.md` and push to `main`; the profile page follows within a minute or so.

The pictures in `profile/assets/` are written by a script, not drawn by hand:

```sh
node scripts/build-assets.mjs
```

It needs Node.js and nothing else. It writes the hero in a dark and a light version and the four link buttons. Change the wording, colours or timing in the script, run it, and commit the pictures with it.

## What to keep in step

- **SDK versions** in the table are live badges and need no edits.
- **The hero's install commands** and the tagline are in `scripts/build-assets.mjs`.
- **The quick-start code** is the code on [docs.authforge.cc/quickstart](https://docs.authforge.cc/quickstart). When that changes, change it here too.
- **The CLI recording** is not kept here: the README shows `media/demo.gif` from [authforge-cli](https://github.com/AuthForgeCC/authforge-cli), which that repository's `npm run media` makes. If the file moves, change the address in `profile/README.md`.

## Things GitHub does to a profile README

- Images use paths relative to `profile/`, and GitHub rewrites them. The hero is a `<picture>` with one source per colour scheme, which follows the reader's GitHub theme. It must not be wrapped in a link: GitHub then moves the image out of the `<picture>` and the theme no longer applies.
- An SVG shown through `<img>` can animate with its own CSS but cannot load fonts or scripts, so the script places monospace text on a fixed grid. The animations stop for readers who ask for reduced motion.
- The diagram is a `mermaid` code block, which GitHub draws itself in the reader's theme.
