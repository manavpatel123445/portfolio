# My portfolio, V8

A round wall with one real screen for each project. Each project has its own story page. Its files are in `src/components/v8`.

This branch has only V8, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## Change your content

| What | File |
|---|---|
| Name, email, GitHub, LinkedIn, headline | `src/data/config.ts` |
| Skills on the keyboard, jobs, education | `src/data/constants.ts` |
| Projects | `src/data/projects.tsx` |
| Project screenshots (about 1450 x 1000) | `public/assets/v2/`, one for each project |

The resume page is built from the same files. When every sample is replaced, set `showSampleNotice` to `false` and set `site` to your real web address in `config.ts`.

To change V8: the colour sets are in `src/components/v8/paint.tsx` (the first set is the one people see). The "hard part" of each project is in `src/components/v8/work.ts`. The "What I did" lines are `did` in `src/data/projects.tsx`. The words for "I'm hiring" and "I have a project" are at the top of `src/components/v8/page.tsx`. Your job type, reply time and time zone are in `job` in `src/data/config.ts`.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
