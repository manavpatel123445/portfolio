# My 3D portfolio

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

See it live: https://manavpatel123445.github.io

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer (take the version marked LTS) and [Git](https://git-scm.com). You do not need any keys, a database or an `.env` file.

Open a terminal and run these lines one by one:

```bash
git clone https://github.com/manavpatel123445/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000 in your browser. You see V12. The other versions open at `/v1`, `/v2`, `/v3`, `/v7`, `/v8`, `/v9/index.html`, `/v10` and `/v11`. To stop the app, press `Ctrl + C` in the terminal.

`npm install` is needed only the first time. It can take a few minutes.

No Git? Open the [project page](https://github.com/manavpatel123445/portfolio), press **Code**, then **Download ZIP**. Unzip it, open a terminal in that folder, and start at `npm install`.

### If it does not start

| What you see | What to do |
|---|---|
| `next: command not found` or `'next' is not recognized` | Run `npm install` first, then `npm run dev`. |
| `Could not read package.json` | You are in the wrong folder. Run `cd portfolio` first. |
| `You are using Node.js ...` and a version number | Your Node.js is too old. Install the LTS version, open a new terminal, and check it with `node -v`. |
| `running scripts is disabled on this system` (Windows) | Use Command Prompt, not PowerShell. |
| Port 3000 is in use | Open the address that the terminal shows, for example http://localhost:3001. |

### Run the finished version

```bash
npm run build
npm start
```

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

## The designs. V12 is the home page

- V1 is the dark design with the 3D keyboard. It opens at `/v1`. Its files are in `src/components/sections` and `src/components/keyboard`.
- V2 is the bright design with the 3D phone, computer, server and database. It opens at `/v2`. Its files are in `src/components/v2` and `src/app/v2`.
- V3 is a drive through a small 3D town, from morning to night. It opens at `/v3`. Its files are in `src/components/v3` and `src/app/v3`.
- V7 is an illustrated manual: blue line drawings on pink paper. It opens with a phone, a screen and a server drawn in 3D lines (`hero.tsx`, `machine.ts`), and scrolling puts them together. Each drawing turns into the real screen. It opens at `/v7`. Its files are in `src/components/v7` and `src/app/v7`.
- All designs use the same words and projects from `src/data`.
- V8 is a round wall with one real screen for each project. People can turn it. When you scroll, the first screen changes into a website, a server and an app (`intro.tsx`), and then the projects change like scenes (`film.tsx`). It has two colours and a little of a third. Each project has its own story page. It opens at `/v8`. Its files are in `src/components/v8` and `src/app/v8`.
- V9 is plain files (no build) in `public/v9`. It opens at `/v9/`. It uses the project pictures in `public/assets/v2`.
- All designs except V9 share one scroll reveal, `src/components/motion/reveal.tsx`. Put `data-reveal` on a group and its parts come in one after the other. It is off for people who ask for less motion.
- The V1 to V12 buttons are only for comparing. They show on the older designs, not on V12. Set `showDesignSwitch` to `false` in `src/data/config.ts` to remove them.

V2 shows its project screens from `public/assets/v2`. For a new project, add `your-id-phone.webp` (696 x 1636) or `your-id-web.webp` (1450 x 1000), then add the id to `PHONE_SCREENS`, `WEB_SCREENS` and `BACKEND` at the top of `src/components/v2/scene.tsx`, and a background colour to `TINTS` in `src/components/v2/page.tsx`.

To change V8: the colour sets are in `src/components/v8/paint.tsx` (the first set is the one people see). The "hard part" of each project is in `src/components/v8/work.ts`. The "What I did" lines are `did` in `src/data/projects.tsx`. The words for "I'm hiring" and "I have a project" are at the top of `src/components/v8/page.tsx`. Your job type, reply time and time zone are in `job` in `src/data/config.ts`.

V7 draws each project as parts on a table: `phone`, `monitor`, `server` and `data`. The words, the parts, the cables and the steps are in `src/components/v7/scenes.ts`. Your role and the three opening titles are at the top of `src/components/v7/hero.tsx`.

To add a project to V7:

1. Add it to `src/data/projects.tsx`.
2. Add a drawing with the same id to `SCENES` in `scenes.ts`. A project without a drawing is not shown in V7.
3. Put its real screens in `public/assets/v2` as `your-id-web.webp` (1450 x 1000) or `your-id-phone.webp` (696 x 1636).
4. Draw the lines for each screen in `src/components/v7/screens.tsx` (web 900 x 620, phone 425 x 1000) and add them to `LINES`.
5. Add its id to `SHAPES` in `page.tsx` to choose its place and size.

V3 needs nothing extra for a new project: it gets a stop on the road, its picture on a big screen, and a shop next to it. To give it its own building, add its id to `BUILDINGS` in `src/components/v3/places.tsx`.

## Put it online on GitHub

The website is at https://manavpatel123445.github.io. GitHub Pages shows the files in the `manavpatel123445.github.io` repository. That repository has only the finished website, not this code. To make those files, run `GITHUB_PAGES=1 pnpm build`. They are then in the `out` folder. Add an empty file named `.nojekyll` next to `index.html`. Change V9 here in `public/v9`, not only in the website repository, or the next update puts the old one back.

## V10: the portfolio for a Unity mobile game developer

Everything is in `src/data/game-developer.ts`: name, email, links, games, numbers, code and jobs. The three games there are samples. To show a real game, put a tall phone recording (720 x 1560, mp4) and one picture from it (jpg, same name) in `public/assets/v10`, and use that name as the `id` of the game. The scene "Runs fast" shows one game with few frames and then with all of them, so its video needs 60 frames each second.

One phone stays on the screen for the whole page. The order and the length of the scenes are in `src/components/v10/plan.ts`.

## V12: the same desk

Your true story, in one 3D room. The sun, the clock and the things on the desk move while you scroll: the first project (17 July 2025), the hard day (23 September 2025, 11 fixes from 16:34 to 19:00), the plan (27 November 2026) and today. At the end, the clock shows the visitor's own time. It is the home page, `/`. The old address `/v12` still works.

- Your words: `src/data/me.ts`. The projects: `src/data/projects.tsx`.
- Every date and time is from the history of your repositories on GitHub. If you change one, change it in `me.ts` and in `src/components/v12/scenes.ts`.
- The scenes (camera, light, sun, clock): `src/components/v12/scenes.ts`. The 3D room: `src/components/v12/room.ts`. The scroll: `src/components/v12/story.tsx`. The look: `src/app/(home)/v12.css`.
- The room and its five lights were made in Blender. The scripts are in `tools/v12`. Run `room.py`, then `pack.py`, then `ship.mjs`. The small files are in `public/assets/v12`.
- Only the sun is worked out live. All other light is saved in the pictures, so the page stays fast.
- People who ask for less motion, very low screens, and browsers without WebGL get one still picture for each scene (`still-*.webp`).

## V11: the games build themselves

The same developer and the same content file as V10, `src/data/game-developer.ts`. Each game is a small 3D world. While you scroll it is a plan in lines, then white blocks, then colours, and then it plays.

- The order and length of the scenes, and where each world stands: `src/components/v11/plan.ts`. The 3D: `src/components/v11/world.ts`. The words: `src/components/v11/show.tsx`.
- The worlds are `public/assets/v11/<game id>.glb`. The three there are samples. Their source is in `tools/v11`. To make them again, run `node tools/v11/make.mjs` and open the link it gives.
- To show a real game, export one small scene from Unity as `.glb` (for example with the free glTFast package) with plain colours, about 25,000 points or fewer, and use the game's `id` as the file name. The lines and the white blocks are made on the page. An animation in the file plays when the game is done.
