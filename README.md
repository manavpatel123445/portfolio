# My portfolio, V2

The bright design with the 3D phone, computer, server and database. Its files are in `src/components/v2`.

This branch has only V2, and it opens at `/`. The `main` branch has every version together.

Next.js, Three.js and TypeScript. Based on [3D Portfolio by Naresh Khatri](https://github.com/Naresh-Khatri/3d-portfolio) (MIT, see `LICENSE`; keep that file).

## Change your content

| What | File |
|---|---|
| Name, email, GitHub, LinkedIn, headline | `src/data/config.ts` |
| Skills on the keyboard, jobs, education | `src/data/constants.ts` |
| Projects | `src/data/projects.tsx` |
| Project screenshots (about 1450 x 1000) | `public/assets/v2/`, one for each project |

The resume page is built from the same files. When every sample is replaced, set `showSampleNotice` to `false` and set `site` to your real web address in `config.ts`.

V2 shows its project screens from `public/assets/v2`. For a new project, add `your-id-phone.webp` (696 x 1636) or `your-id-web.webp` (1450 x 1000), then add the id to `PHONE_SCREENS`, `WEB_SCREENS` and `BACKEND` at the top of `src/components/v2/scene.tsx`, and a background colour to `TINTS` in `src/components/v2/page.tsx`.

## Run it

    npm run dev      # http://localhost:3000
    npm run build && npm start
