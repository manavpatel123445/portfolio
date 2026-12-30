/* THE SCENES OF V12. Every panel of the page has a start and an end. Between them, everything below moves with the scroll. */

/** The five lights. Each one was made in Blender and saved as pictures (see README.md). */
export type Light = "gold" | "dusk" | "day" | "plan" | "lamp";
/** How bright the brightest point of each picture is. Written by the script that makes them. */
export const TOPS: Record<string, number> = { "day-base": 1.4546, "day-room": 1.6437, "dusk-base": 2.7228, "dusk-mess": 1.4446, "dusk-room": 0.4409, "gold-base": 0.9167, "gold-room": 1.0774, "lamp-base": 1.7114, "lamp-plan": 1.8458, "lamp-room": 1.2264, "plan-base": 1.4933, "plan-plan": 1.4774, "plan-room": 1.6368 };

export type Shot = {
  /** The middle of what you look at, in metres: right, up, to you. */
  at: [number, number, number];
  /** How much must fit in the free part of the screen, in metres. */
  fit: [number, number];
  /** Where the camera stands: to the right and up, in degrees. */
  from: [number, number];
  /** The free part of the screen: middle and size, from 0 to 1. On a tall screen the page measures it. */
  free: [number, number, number, number];
};

export type Moment = {
  wide: Shot; tall: Shot;
  light: Light;
  /** Where the sun hits the wall (right, up) and how strong it is. */
  sun: [number, number, number]; color: [number, number, number];
  /** The clock, in minutes. "now" is the visitor's own time. */
  clock: number | "now";
  lid: number; mess: number; plan: number; lamp: number;
  /** How dark or light the side behind the text is on a wide screen. */
  side: number;
  screen: "camera" | "fixes" | "eventify" | "next";
  /** How bright the laptop and the monitor are. */
  glow: [number, number];
};

const LAPTOP: [number, number, number] = [-0.31, 0.965, -0.5], MONITOR: [number, number, number] = [0.5, 1.236, -0.72];
const shot = (at: Shot["at"], fit: Shot["fit"], from: Shot["from"], free: Shot["free"]): Shot => ({ at, fit, from, free });
const TOP: Shot["free"] = [0.5, 0.29, 0.92, 0.4];
const RIGHT: Shot["free"] = [0.71, 0.5, 0.52, 0.72], STORY: Shot["free"] = [0.68, 0.5, 0.6, 0.86];

const GOLD: Moment["color"] = [1, 0.5, 0.19], RED: Moment["color"] = [1, 0.3, 0.1], DAY: Moment["color"] = [1, 0.86, 0.66];

const hello: Moment = {
  wide: shot([0.08, 1.33, -0.6], [2.95, 1.75], [-3, 3], [0.6, 0.57, 0.8, 0.8]), tall: shot([0.06, 1.44, -0.6], [1.9, 1.5], [-3, 4], TOP),
  light: "gold", sun: [1.24, 1.42, 8], color: GOLD, clock: 1035, lid: 0, mess: 0, plan: 0, lamp: 0, side: 0, screen: "camera", glow: [0.9, 0],
};
const first: Moment = { ...hello, wide: shot([0.1, 1.33, -0.6], [2.5, 1.5], [4, 5], STORY), tall: shot([-0.1, 1.2, -0.6], [1.15, 0.95], [4, 6], TOP), sun: [0.8, 1.42, 8], clock: 1046, lid: 1 };
const camera: Moment = { ...first, wide: shot(LAPTOP, [0.53, 0.37], [5, 9], RIGHT), tall: shot(LAPTOP, [0.5, 0.37], [3, 9], TOP), sun: [1, 1.5, 8], clock: 1129, side: 1 };
const hard: Moment = { ...first, wide: shot([0.02, 1.44, -0.6], [2.35, 1.5], [-6, 5], STORY), tall: shot([0.2, 1.44, -0.6], [1.55, 1.45], [-5, 5], TOP), side: 0, sun: [0.55, 1.35, 8], clock: 1714, screen: "fixes" };
const eventify: Moment = { ...hello, wide: shot(LAPTOP, [0.53, 0.37], [-9, 8], RIGHT), tall: shot(LAPTOP, [0.5, 0.37], [-4, 9], TOP), light: "day", sun: [0.1, 1.05, 10], color: DAY, clock: 2384, lid: 1, side: 1, screen: "eventify" };
const plan: Moment = { ...eventify, side: 0, wide: shot([0.02, 1.42, -0.7], [2.45, 1.45], [3, 4], STORY), tall: shot([-0.12, 1.5, -0.7], [2.05, 1.35], [0, 4], TOP), light: "plan", sun: [-0.25, 1.2, 10], clock: 3085, plan: 1, glow: [0.9, 0.95] };
const gearloop: Moment = { ...plan, wide: shot(MONITOR, [0.86, 0.6], [6, 3], RIGHT), tall: shot(MONITOR, [0.86, 0.62], [3, 3], TOP), sun: [-0.1, 1.25, 10], side: 1, glow: [0.35, 0.95] };
const today: Moment = { ...plan, wide: shot([0.42, 1.4, -0.65], [1.9, 1.35], [-8, 5], [0.71, 0.51, 0.54, 0.8]), side: 1, tall: shot([0.62, 1.42, -0.65], [1.4, 1.2], [-6, 5], TOP), light: "lamp", sun: [0.9, 1.6, 0], color: RED, clock: "now", lamp: 1, screen: "next", glow: [0.8, 0.75] };
const goodbye: Moment = { ...today, side: 0, wide: shot([0.05, 1.36, -0.6], [2.75, 1.7], [2, 3], STORY), tall: shot([0.2, 1.42, -0.6], [2.4, 1.5], [2, 4], TOP) };

/** One for each panel of the page, in the same order: how it starts and how it ends. */
export const SCENES: Record<string, [Moment, Moment]> = {
  hello: [hello, { ...hello, lid: 0.35, sun: [1.12, 1.42, 8], clock: 1042 }],
  first: [first, { ...first, wide: { ...first.wide, fit: [2.3, 1.42] }, sun: [0.88, 1.45, 8], clock: 1080 }],
  camera: [camera, { ...camera, wide: { ...camera.wide, from: [1, 8] }, sun: [1.05, 1.55, 8], clock: 1140 }],
  hard: [hard, { ...hard, wide: { ...hard.wide, fit: [2.15, 1.42], from: [2, 5] }, light: "dusk", sun: [1.7, 2.1, 0], color: RED, clock: 1860, mess: 1 }],
  eventify: [eventify, { ...eventify, wide: { ...eventify.wide, from: [-5, 8] }, sun: [0.2, 1.05, 10], clock: 2400 }],
  plan: [plan, { ...plan, wide: { ...plan.wide, from: [0, 4] }, sun: [-0.18, 1.22, 10], clock: 3100 }],
  gearloop: [gearloop, { ...gearloop, wide: { ...gearloop.wide, from: [2, 3] }, sun: [0, 1.28, 10], clock: 3120 }],
  today: [today, { ...today, wide: { ...today.wide, from: [-4, 5] } }],
  goodbye: [goodbye, goodbye],
};
