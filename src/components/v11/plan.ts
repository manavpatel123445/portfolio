import { building, games } from "@/data/game-developer";
import { clamp, during } from "../v8/scroll";

/** The scenes: hello, one for each game, skills, jobs, goodbye. A place on the page is the scene and how far it is, for example 2.5. */
export const SKILLS = games.length + 1, JOBS = SKILLS + 1, END = JOBS + 1;
/** How far you scroll in each scene, in parts of 100 of the screen height. */
export const LENGTHS = [70, ...games.map(() => 175), 220, 140];
export const START = LENGTHS.map((_, index) => LENGTHS.slice(0, index).reduce((total, item) => total + item, 0));
export const LONG = LENGTHS.reduce((total, item) => total + item, 0);

/** What happens to a game, from 0 to 1 of its scene. */
export const LINES = [-0.12, 0.08], BLOCKS = [0.09, 0.25], STORY = [0.26, 0.52], COLOURS = [0.54, 0.68], LEAVE = 0.86;
/** When each text is there. A small screen shows one text at a time. */
export const TURNS: Record<string, { wide: number[]; small: number[] }> = {
  all: { wide: [-9, 9], small: [-9, 9] },
  game: { wide: [-9, 9], small: [-9, 0.13] },
  hard: { wide: [0.08, 0.53], small: [0.13, 0.53] },
  made: { wide: [0.53, 0.7], small: [0.53, 0.7] },
  result: { wide: [0.7, 9], small: [0.7, 9] },
  ...Object.fromEntries([0, 1, 2, 3].map((k) => [`skill${k}`, { wide: [k ? k / 4 : -9, k === 3 ? 9 : (k + 1) / 4], small: [k ? k / 4 : -9, k === 3 ? 9 : (k + 1) / 4] }])),
};
/** With less motion the page shows only these moments. */
const MOMENTS = [[0], ...games.map(() => [0.05, 0.525, 0.69, 0.8]), [0.12, 0.37, 0.62, 0.95], [0.15, 0.5, 0.75], [0]];
export const calmPlace = (place: number) => {
  const scene = Math.min(END, Math.floor(place + 0.06)), local = place - scene;
  return scene + MOMENTS[scene].reduce((best, item) => (Math.abs(item - local) < Math.abs(best - local) ? item : best));
};

export type Pose = { x: number; y: number; size: number; turn: number };
export type Look = Pose & { lines: number; blocks: number; colours: number; focus: number; part: string; early: number; story: number | null };

const numberOf = (id: string) => Math.max(0, games.findIndex((game) => game.id === id));
const SHOWN = building.skills.map(({ game }) => numberOf(game));

/** Where every game stands in each stop of the trip. x and y are parts of the screen, size is in pixels. */
function stops(w: number, h: number, small: boolean): Record<number, Pose>[] {
  const short = h < 700;
  const big = small ? Math.min(w * 0.98, h * (short ? 0.42 : 0.46)) : Math.min(w * 0.64, h * 1.1);
  const alone = (index: number, zoom = 1, turn = 0): Record<number, Pose> => ({ [index]: { x: small ? 0.5 : index % 2 ? (h < 500 ? 0.27 : 0.31) : 0.69, y: small ? (short ? 0.335 : 0.36) : 0.53, size: big * zoom, turn } });
  const skill = (index: number, zoom: number, turn: number) => ({ [index]: { x: small ? 0.5 : 0.7, y: small ? (short ? 0.335 : 0.365) : 0.54, size: big * (small ? 1 : zoom), turn } });
  const some = (list: number[][]) => Object.fromEntries(list.map(([x, y, size, turn], index) => [index, { x, y, size, turn }]));
  const row = Math.min(w * 0.275, h * 0.62);
  return [
    some(small ? [[0.5, short ? 0.515 : 0.545, Math.min(w * 0.94, h * (short ? 0.34 : 0.42)), 0], [0.12, short ? 0.39 : 0.365, Math.min(w * 0.54, h * 0.26), 0.25], [0.88, 0.37, Math.min(w * 0.54, h * 0.26), -0.15]] : [[0.5, short ? 0.76 : 0.69, Math.min(w * 0.46, h * (short ? 0.8 : 0.92)), 0], [0.155, 0.74, Math.min(w * 0.37, h * 0.74), 0.2], [0.845, 0.75, Math.min(w * 0.37, h * 0.74), -0.1]]),
    ...games.map((_, index) => alone(index)),
    skill(SHOWN[0], 1.12, 0.12), skill(SHOWN[1], 1.12, -0.12), skill(SHOWN[2], 1.12, 0.5), skill(SHOWN[3], 1.12, -0.12),
    some(small ? [[0.5, 0.315, Math.min(w * 0.52, h * (short ? 0.21 : 0.25)), 0], [0.26, short ? 0.45 : 0.475, Math.min(w * 0.52, h * 0.25), 0.2], [0.75, short ? 0.455 : 0.48, Math.min(w * 0.52, h * 0.25), -0.1]] : [[0.7, 0.31, Math.min(w * 0.31, h * 0.56), 0], [0.57, 0.7, Math.min(w * 0.31, h * 0.56), 0.2], [0.845, 0.71, Math.min(w * 0.31, h * 0.56), -0.1]]),
    some(small ? [[0.27, 0.37, Math.min(w * 0.52, h * 0.27), 0], [0.74, 0.38, Math.min(w * 0.52, h * 0.27), 0.2], [0.27, 0.58, Math.min(w * 0.52, h * 0.27), -0.1], [0.74, 0.58, Math.min(w * 0.52, h * 0.27), 0]] : [[0.145, 0.66, row, 0], [0.385, 0.7, row, 0.2], [0.63, 0.7, row, -0.1], [0.865, 0.7, row, 0]]),
  ];
}
/** From which place to which place the page goes to the next stop. */
const TRIPS = [
  [0.35, 1], ...games.map((_, index) => [index + 1 + LEAVE, index + 2]),
  ...[1, 2, 3].map((k) => [SKILLS + k / 4 - 0.035, SKILLS + k / 4 + 0.045]),
  [SKILLS + 0.93, JOBS], [JOBS + 0.84, END],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Number `games.length` is the empty place for the next game. */
export function looks(place: number, w: number, h: number, small: boolean): (Look | null)[] {
  const all = stops(w, h, small);
  let stop = 0;
  while (stop < TRIPS.length && place >= TRIPS[stop][1]) stop++;
  const move = stop < TRIPS.length ? during(place, TRIPS[stop]) : 0, from = all[stop], to = all[Math.min(stop + 1, all.length - 1)];
  return Array.from({ length: games.length + 1 }, (_, index) => {
    const a = from[index], b = to[index];
    if (!a && (!b || !move)) return null;
    // The hello games leave to the sides. The others go up, and the new ones come from below. On a small screen the skills go across, so they never cover the text.
    const across = small && place > SKILLS && place < JOBS - 0.1, start = a ?? (across ? { ...b, x: 1.8 } : { ...b, y: 1.75 }), end = b ?? (stop === 0 ? { ...a, x: a.x < 0.5 ? -0.5 : 1.5, y: a.y + 0.1 } : across ? { ...a, x: -0.8 } : { ...a, y: -0.75 });
    const pose = { x: mix(start.x, end.x, move), y: mix(start.y, end.y, move), size: mix(start.size, end.size, move), turn: mix(start.turn, end.turn, move) };
    const look: Look = { ...pose, lines: 0, blocks: 1, colours: 1, focus: 0, part: "", early: 0, story: null };
    if (index === games.length) return { ...look, lines: move || (stop === all.length - 1 ? 1 : 0), blocks: 0 };
    const t = place - index - 1;
    if (t > -1 && t < 1 && (index > 0 || t > -0.65)) {
      look.lines = clamp((t - LINES[0]) / (LINES[1] - LINES[0])) * (1 - during(t, [BLOCKS[1], BLOCKS[1] + 0.06]));
      look.blocks = clamp((t - BLOCKS[0]) / (BLOCKS[1] - BLOCKS[0]));
      look.colours = clamp((t - COLOURS[0]) / (COLOURS[1] - COLOURS[0]));
      look.turn += clamp(t) * 0.42 - 0.12;
      look.part = building.story[games[index].id] ?? ""; look.early = during(t, [STORY[0] - 0.05, STORY[0]]);
      // The first game was already in the hello. It goes back to its plan.
      if (index === 0 && t < 0) { const back = clamp((t + 0.65) / 0.45); look.blocks = 1 - back; look.colours = 1; look.lines = clamp((t + 0.6) / 0.5); look.turn = mix(0, -0.12, back); }
      look.story = t < COLOURS[0] && !(index === 0 && t < -0.2) ? clamp((t - STORY[0]) / (STORY[1] - STORY[0])) : null;
    }
    if (place >= SKILLS - 1 + LEAVE && place < JOBS && index !== games.length - 1 || place >= SKILLS && place < JOBS) {
      const now = Math.min(3, Math.floor((place - SKILLS) * 4 + 0.02));
      look.focus = 1; look.part = building.skills[Math.max(0, SHOWN[Math.max(0, now)] === index ? now : SHOWN.indexOf(index))]?.part ?? "";
    }
    if (place >= SKILLS + 0.93) {
      const t2 = place - JOBS, was = place < JOBS;
      look.lines = was ? during(t2, [-0.05, 0]) : 1 - during(t2, [0.5, 0.58]);
      look.blocks = was && a ? 1 - during(t2, [-0.07, -0.02]) : clamp((t2 - 0.3) / 0.22);
      look.colours = was ? 0 : clamp((t2 - 0.6) / 0.18);
      look.focus = was && a ? 1 : 0;
    }
    return look;
  });
}
