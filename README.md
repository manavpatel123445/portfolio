# My portfolio, V11

The portfolio for a Unity mobile game developer where the games build themselves. Its files are in `src/components/v11`.

This branch has only V11, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

See it live: https://manavpatel123445.github.io/v11/

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer (take the version marked LTS) and [Git](https://git-scm.com). You do not need any keys, a database or an `.env` file.

Open a terminal and run these lines one by one:

```bash
git clone --branch v11 https://github.com/manavpatel123445/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000 in your browser. To stop the app, press `Ctrl + C` in the terminal.

`npm install` is needed only the first time. It can take a few minutes.

No Git? Open the [v11 branch](https://github.com/manavpatel123445/portfolio/tree/v11), press **Code**, then **Download ZIP**. Unzip it, open a terminal in that folder, and start at `npm install`.

### If it does not start

| What you see | What to do |
|---|---|
| `next: command not found` or `'next' is not recognized` | Run `npm install` first, then `npm run dev`. |
| `Could not read package.json` | You are in the wrong folder. Run `cd portfolio` first. |
| `You are using Node.js ...` and a version number | Your Node.js is too old. Install the LTS version, open a new terminal, and check it with `node -v`. |
| `running scripts is disabled on this system` (Windows) | Use Command Prompt, not PowerShell. |
| Port 3000 is in use | Open the address that the terminal shows, for example http://localhost:3001. |
| Another design opens, not V11 | You are on another branch. Run `git switch v11`, then `npm install` again. |

### Run the finished version

```bash
npm run build
npm start
```

## V11: the games build themselves

Everything about the developer is in `src/data/game-developer.ts`. Each game is a small 3D world. While you scroll it is a plan in lines, then white blocks, then colours, and then it plays.

- The order and length of the scenes, and where each world stands: `src/components/v11/plan.ts`. The 3D: `src/components/v11/world.ts`. The words: `src/components/v11/show.tsx`.
- The worlds are `public/assets/v11/<game id>.glb`. The three there are samples. Their source is in `tools/v11`. To make them again, run `node tools/v11/make.mjs` and open the link it gives.
- To show a real game, export one small scene from Unity as `.glb` (for example with the free glTFast package) with plain colours, about 25,000 points or fewer, and use the game's `id` as the file name. The lines and the white blocks are made on the page. An animation in the file plays when the game is done.
