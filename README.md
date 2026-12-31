# My portfolio, V7

An illustrated manual: blue line drawings on pink paper that turn into the real screens. Its files are in `src/components/v7`.

This branch has only V7, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

See it live: https://manavpatel123445.github.io/v7/

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer (take the version marked LTS) and [Git](https://git-scm.com). You do not need any keys, a database or an `.env` file.

Open a terminal and run these lines one by one:

```bash
git clone --branch v7 https://github.com/manavpatel123445/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000 in your browser. To stop the app, press `Ctrl + C` in the terminal.

`npm install` is needed only the first time. It can take a few minutes.

No Git? Open the [v7 branch](https://github.com/manavpatel123445/portfolio/tree/v7), press **Code**, then **Download ZIP**. Unzip it, open a terminal in that folder, and start at `npm install`.

### If it does not start

| What you see | What to do |
|---|---|
| `next: command not found` or `'next' is not recognized` | Run `npm install` first, then `npm run dev`. |
| `Could not read package.json` | You are in the wrong folder. Run `cd portfolio` first. |
| `You are using Node.js ...` and a version number | Your Node.js is too old. Install the LTS version, open a new terminal, and check it with `node -v`. |
| `running scripts is disabled on this system` (Windows) | Use Command Prompt, not PowerShell. |
| Port 3000 is in use | Open the address that the terminal shows, for example http://localhost:3001. |
| Another design opens, not V7 | You are on another branch. Run `git switch v7`, then `npm install` again. |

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

V7 draws each project as parts on a table: `phone`, `monitor`, `server` and `data`. The words, the parts, the cables and the steps are in `src/components/v7/scenes.ts`. Your role and the three opening titles are at the top of `src/components/v7/hero.tsx`.

To add a project to V7:

1. Add it to `src/data/projects.tsx`.
2. Add a drawing with the same id to `SCENES` in `scenes.ts`. A project without a drawing is not shown in V7.
3. Put its real screens in `public/assets/v2` as `your-id-web.webp` (1450 x 1000) or `your-id-phone.webp` (696 x 1636).
4. Draw the lines for each screen in `src/components/v7/screens.tsx` (web 900 x 620, phone 425 x 1000) and add them to `LINES`.
5. Add its id to `SHAPES` in `page.tsx` to choose its place and size.
