import { code, developer, games, goodbye, speed } from "@/data/game-developer";

/**
 * The scenes of the page, in order: hello, one for each game, speed, code, then the text, then goodbye.
 * One phone stays on the screen for all of them.
 */
export const NAMES: [string, string][] = [developer.hero, ...games.map(({ name }) => name), speed.name, code.name, ["", ""], goodbye];
export const SPEED = games.length + 1, CODE = SPEED + 1, TEXT = CODE + 1, END = TEXT + 1;

const numberOf = (id: string) => Math.max(0, games.findIndex((game) => game.id === id));
/** Which game is on the phone in each scene. */
export const SCREENS = [0, ...games.map((_, index) => index), numberOf(speed.game), ...Array(3).fill(numberOf(code.game))];

/** How far you scroll in each scene, in parts of 100 of the screen height. A small screen shows one text at a time, so it needs more. */
export const LENGTHS = {
  wide: [70, ...games.map(() => 130), 115, 90],
  small: [70, ...games.map(() => 165), 130, 110],
};
export const sum = (list: number[]) => list.reduce((total, item) => total + item, 0);

/** The part of a scene where it changes to the next one. Before this, the texts of the scene take turns. */
export const CHANGE = [0.66, 1];
/** When each text is on the screen, from 0 to 1 of its scene: first on a wide screen, then on a small one. */
export const TURNS = {
  always: { wide: [-9, 9], small: [-9, 9] },
  game: { wide: [-9, 9], small: [-9, 0.2] },
  made: { wide: [-9, 0.32], small: [0.2, 0.42] },
  hard: { wide: [0.32, 9], small: [0.42, 9] },
  first: { wide: [-9, 9], small: [-9, 0.4] },
  second: { wide: [-9, 9], small: [0.4, 9] },
  wide: { wide: [-9, 9], small: [9, 9] },
};
/** When the speed goes from the old number to the new one. */
export const FASTER = 0.28;
/** When the lines of code light up. */
export const LINES = { wide: [0.06, 0.8], small: [0.42, 0.92] };
