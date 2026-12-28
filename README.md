# My 3D portfolio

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

## Five designs: V1, V2, V3, V7 and V8

- V1 is the dark design with the 3D keyboard. It opens at `/`. Its files are in `src/components/sections` and `src/components/keyboard`.
- V2 is the bright design with the 3D phone, computer, server and database. It opens at `/v2`. Its files are in `src/components/v2` and `src/app/v2`.
- V3 is a drive through a small 3D town, from morning to night. It opens at `/v3`. Its files are in `src/components/v3` and `src/app/v3`.
- V7 is an illustrated manual: blue line drawings on pink paper, no 3D and no game. Each drawing turns into the real screen. It opens at `/v7`. Its files are in `src/components/v7` and `src/app/v7`.
- All designs use the same words and projects from `src/data`.
- V8 is a round wall with one real screen for each project. People can turn it. When you scroll, the first screen changes into a website, a server and an app (`intro.tsx`), and then the projects change like scenes (`film.tsx`). It has two colours and a little of a third. Each project has its own story page. It opens at `/v8`. Its files are in `src/components/v8` and `src/app/v8`.
- The V1 / V2 / V3 / V7 / V8 buttons are only for comparing. Set `showDesignSwitch` to `false` in `src/data/config.ts` to remove them.

V2 shows its project screens from `public/assets/v2`. For a new project, add `your-id-phone.webp` (696 x 1636) or `your-id-web.webp` (1450 x 1000), then add the id to `PHONE_SCREENS`, `WEB_SCREENS` and `BACKEND` at the top of `src/components/v2/scene.tsx`, and a background colour to `TINTS` in `src/components/v2/page.tsx`.

To change V8: the colour sets are in `src/components/v8/paint.tsx` (the first set is the one people see). The "hard part" of each project is in `src/components/v8/work.ts`. The "What I did" lines are `did` in `src/data/projects.tsx`. The words for "I'm hiring" and "I have a project" are at the top of `src/components/v8/page.tsx`. Your job type, reply time and time zone are in `job` in `src/data/config.ts`.

V7 draws each project as parts on a table: `phone`, `monitor`, `server` and `data`. The words, the parts, the cables and the steps are in `src/components/v7/scenes.ts`. Your role and first sentence are at the top of `src/components/v7/page.tsx`.

To add a project to V7:

1. Add it to `src/data/projects.tsx`.
2. Add a drawing with the same id to `SCENES` in `scenes.ts`. A project without a drawing is not shown in V7.
3. Put its real screens in `public/assets/v2` as `your-id-web.webp` (1450 x 1000) or `your-id-phone.webp` (696 x 1636).
4. Draw the lines for each screen in `src/components/v7/screens.tsx` (web 900 x 620, phone 425 x 1000) and add them to `LINES`.
5. Add its id to `SHAPES` in `page.tsx` to choose its place and size.

V3 needs nothing extra for a new project: it gets a stop on the road, its picture on a big screen, and a shop next to it. To give it its own building, add its id to `BUILDINGS` in `src/components/v3/places.tsx`.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start

## Put it online on GitHub

The website is at https://manavpatel123445.github.io. GitHub Pages shows the files in the `manavpatel123445.github.io` repository. That repository has only the finished website, not this code. To make those files, run `GITHUB_PAGES=1 pnpm build`. They are then in the `out` folder. Add an empty file named `.nojekyll` next to `index.html`.
