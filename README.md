# My portfolio, V3

A drive through a small 3D town, from morning to night. Its files are in `src/components/v3`.

This branch has only V3, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## Change your content

| What | File |
|---|---|
| Name, email, GitHub, LinkedIn, headline | `src/data/config.ts` |
| Skills on the keyboard, jobs, education | `src/data/constants.ts` |
| Projects | `src/data/projects.tsx` |
| Project screenshots (about 1450 x 1000) | `public/assets/v2/`, one for each project |

The resume page is built from the same files. When every sample is replaced, set `showSampleNotice` to `false` and set `site` to your real web address in `config.ts`.

V3 needs nothing extra for a new project: it gets a stop on the road, its picture on a big screen, and a shop next to it. To give it its own building, add its id to `BUILDINGS` in `src/components/v3/places.tsx`.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
