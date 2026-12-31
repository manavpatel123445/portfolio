# My portfolio, V10

The portfolio for a Unity mobile game developer: one phone plays each game. Its files are in `src/components/v10`.

This branch has only V10, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

See it live: https://manavpatel123445.github.io/v10/

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer (take the version marked LTS) and [Git](https://git-scm.com). You do not need any keys, a database or an `.env` file.

Open a terminal and run these lines one by one:

```bash
git clone --branch v10 https://github.com/manavpatel123445/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000 in your browser. To stop the app, press `Ctrl + C` in the terminal.

`npm install` is needed only the first time. It can take a few minutes.

No Git? Open the [v10 branch](https://github.com/manavpatel123445/portfolio/tree/v10), press **Code**, then **Download ZIP**. Unzip it, open a terminal in that folder, and start at `npm install`.

### If it does not start

| What you see | What to do |
|---|---|
| `next: command not found` or `'next' is not recognized` | Run `npm install` first, then `npm run dev`. |
| `Could not read package.json` | You are in the wrong folder. Run `cd portfolio` first. |
| `You are using Node.js ...` and a version number | Your Node.js is too old. Install the LTS version, open a new terminal, and check it with `node -v`. |
| `running scripts is disabled on this system` (Windows) | Use Command Prompt, not PowerShell. |
| Port 3000 is in use | Open the address that the terminal shows, for example http://localhost:3001. |
| Another design opens, not V10 | You are on another branch. Run `git switch v10`, then `npm install` again. |

### Run the finished version

```bash
npm run build
npm start
```

## V10: the portfolio for a Unity mobile game developer

Everything is in `src/data/game-developer.ts`: name, email, links, games, numbers, code and jobs. The three games there are samples. To show a real game, put a tall phone recording (720 x 1560, mp4) and one picture from it (jpg, same name) in `public/assets/v10`, and use that name as the `id` of the game. The scene "Runs fast" shows one game with few frames and then with all of them, so its video needs 60 frames each second.

One phone stays on the screen for the whole page. The order and the length of the scenes are in `src/components/v10/plan.ts`.
