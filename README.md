# My portfolio, V12

"The same desk": a true story in one 3D room. Its files are in `src/components/v12`.

This branch has only V12, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## V12: the same desk

Your true story, in one 3D room. The sun, the clock and the things on the desk move while you scroll: the first project (17 July 2025), the hard day (23 September 2025, 11 fixes from 16:34 to 19:00), the plan (27 November 2026) and today. At the end, the clock shows the visitor's own time. It opens at `/`.

- Your words: `src/data/me.ts`. The projects: `src/data/projects.tsx`.
- Every date and time is from the history of your repositories on GitHub. If you change one, change it in `me.ts` and in `src/components/v12/scenes.ts`.
- The scenes (camera, light, sun, clock): `src/components/v12/scenes.ts`. The 3D room: `src/components/v12/room.ts`. The scroll: `src/components/v12/story.tsx`. The look: `src/app/(home)/v12.css`.
- The room and its five lights were made in Blender. The scripts are in `tools/v12`. Run `room.py`, then `pack.py`, then `ship.mjs`. The small files are in `public/assets/v12`.
- Only the sun is worked out live. All other light is saved in the pictures, so the page stays fast.
- People who ask for less motion, very low screens, and browsers without WebGL get one still picture for each scene (`still-*.webp`).

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
