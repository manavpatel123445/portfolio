# My portfolio, V1

The dark design with the 3D keyboard. Its files are in `src/components/sections` and `src/components/keyboard`.

This branch has only V1, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## Change your content

| What | File |
|---|---|
| Name, email, GitHub, LinkedIn, headline | `src/data/config.ts` |
| Skills on the keyboard, jobs, education | `src/data/constants.ts` |
| Projects | `src/data/projects.tsx` |
| Project screenshots (about 1450 x 1000) | `public/assets/v2/`, one for each project |

The resume page is built from the same files. When every sample is replaced, set `showSampleNotice` to `false` and set `site` to your real web address in `config.ts`.

## Give a project the full screen

In `projects.tsx`, a project with a `flow` gets a full screen, and the keyboard plays its steps:

    color: "#4a22d4",            // dark enough for white text
    flow: {
      action: "Place an order",  // the button
      steps: [
        { key: S.REACT_NATIVE, text: "A customer taps Order." },
        { key: S.NODEJS, text: "The API checks the menu and price." },
      ],
    },

Keep this for your best 2 or 3. Projects without a `flow` go in the "More work" list.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
