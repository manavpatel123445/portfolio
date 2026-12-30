# My portfolio, V10

The portfolio for a Unity mobile game developer: one phone plays each game. Its files are in `src/components/v10`.

This branch has only V10, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## V10: the portfolio for a Unity mobile game developer

Everything is in `src/data/game-developer.ts`: name, email, links, games, numbers, code and jobs. The three games there are samples. To show a real game, put a tall phone recording (720 x 1560, mp4) and one picture from it (jpg, same name) in `public/assets/v10`, and use that name as the `id` of the game. The scene "Runs fast" shows one game with few frames and then with all of them, so its video needs 60 frames each second.

One phone stays on the screen for the whole page. The order and the length of the scenes are in `src/components/v10/plan.ts`.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
