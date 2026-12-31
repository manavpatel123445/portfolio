# My portfolio, V12

"The same desk": a true story in one 3D room. Its files are in `src/components/v12`.

This branch has only V12, and it opens at `/`. The `main` branch has every version together.

See it live: https://manavpatel123445.github.io

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer (take the version marked LTS) and [Git](https://git-scm.com). You do not need any keys, a database or an `.env` file.

Open a terminal and run these lines one by one:

```bash
git clone --branch v12 https://github.com/manavpatel123445/portfolio.git
cd portfolio
npm install
npm run dev
```

Then open http://localhost:3000 in your browser. To stop the app, press `Ctrl + C` in the terminal.

`npm install` is needed only the first time. It can take a few minutes.

No Git? Open the [v12 branch](https://github.com/manavpatel123445/portfolio/tree/v12), press **Code**, then **Download ZIP**. Unzip it, open a terminal in that folder, and start at `npm install`.

### If it does not start

| What you see | What to do |
|---|---|
| `next: command not found` or `'next' is not recognized` | Run `npm install` first, then `npm run dev`. |
| `Could not read package.json` | You are in the wrong folder. Run `cd portfolio` first. |
| `You are using Node.js ...` and a version number | Your Node.js is too old. Install the LTS version, open a new terminal, and check it with `node -v`. |
| `running scripts is disabled on this system` (Windows) | Use Command Prompt, not PowerShell. |
| Port 3000 is in use | Open the address that the terminal shows, for example http://localhost:3001. |
| Another design opens, not the room with the desk | You are on another branch. Run `git switch v12`, then `npm install` again. |
| Pictures in place of the moving 3D room | This is normal when the browser has no 3D (WebGL), or when the computer asks for less motion. |

### Run the finished version

```bash
npm run build
npm start
```

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## V12: the same desk

Your true story, in one 3D room. The sun, the clock and the things on the desk move while you scroll: the first project (17 July 2025), the hard day (23 September 2025, 11 fixes from 16:34 to 19:00), the plan (27 November 2026) and today. At the end, the clock shows the visitor's own time. It opens at `/`.

- Your words: `src/data/me.ts`. The projects: `src/data/projects.tsx`.
- Every date and time is from the history of your repositories on GitHub. If you change one, change it in `me.ts` and in `src/components/v12/scenes.ts`.
- The scenes (camera, light, sun, clock): `src/components/v12/scenes.ts`. The 3D room: `src/components/v12/room.ts`. The scroll: `src/components/v12/story.tsx`. The look: `src/app/(home)/v12.css`.
- The room and its five lights were made in Blender. The scripts are in `tools/v12`. Run `room.py`, then `pack.py`, then `ship.mjs`. The small files are in `public/assets/v12`.
- Only the sun is worked out live. All other light is saved in the pictures, so the page stays fast.
- People who ask for less motion, very low screens, and browsers without WebGL get one still picture for each scene (`still-*.webp`).
