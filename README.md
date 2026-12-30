# My portfolio, V11

The portfolio for a Unity mobile game developer where the games build themselves. Its files are in `src/components/v11`.

This branch has only V11, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## V11: the games build themselves

Everything about the developer is in `src/data/game-developer.ts`. Each game is a small 3D world. While you scroll it is a plan in lines, then white blocks, then colours, and then it plays.

- The order and length of the scenes, and where each world stands: `src/components/v11/plan.ts`. The 3D: `src/components/v11/world.ts`. The words: `src/components/v11/show.tsx`.
- The worlds are `public/assets/v11/<game id>.glb`. The three there are samples. Their source is in `tools/v11`. To make them again, run `node tools/v11/make.mjs` and open the link it gives.
- To show a real game, export one small scene from Unity as `.glb` (for example with the free glTFast package) with plain colours, about 25,000 points or fewer, and use the game's `id` as the file name. The lines and the white blocks are made on the page. An animation in the file plays when the game is done.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
