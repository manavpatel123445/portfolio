/**
 * EVERYTHING ABOUT THE GAME DEVELOPER IN V10 AND V11 IS HERE. All of it is sample content until you change it.
 * Videos: put a tall phone recording (720 x 1560, 8 to 20 seconds, mp4) in public/assets/v10,
 * and one picture from it with the same name (jpg).
 */
export type Game = {
  id: string;
  /** The name in two parts: one on each side of the phone. For a name with one word, leave the second empty. */
  name: [string, string];
  kind: string;
  status: "Released" | "In progress" | "Test game" | "Game jam";
  summary: string;
  team: string;
  time: string;
  /** Leave empty when there is no link yet. */
  play: string;
  apple: string;
  made: string[];
  story: { problem: string; work: string; result: string; better: string };
};

export const developer = {
  name: "Developer Name",
  email: "you@example.com",
  github: "",
  linkedin: "",
  /** Put the PDF in public and write its address, for example "/resume.pdf". The button shows when this is not empty. */
  resume: "",
  hero: ["Mobile", "games"] as [string, string],
  intro: "I make them in Unity, from the first test to the store.",
  look: "Open to a full-time job at a mobile game studio.",
  numbers: "6 years, 12 released games and 4 million downloads.",
};

export const games: Game[] = [
  {
    id: "roof-dash", name: ["Roof", "Dash"], kind: "Runner", status: "Released", team: "4 people", time: "5 months", play: "", apple: "",
    summary: "Run over the city, jump between roofs and collect every coin.",
    made: ["Running, jumping and lane changes", "Roofs that are built while you run", "Daily missions and the coin shop"],
    story: {
      problem: "New players fell at the first jump and closed the game.",
      work: "I added a short wait after the edge, so a late tap still jumps. I also made the first roofs wider.",
      result: "More players finished the first run: 58% before, 81% after.",
      better: "I would test the first minute with new players in week one, not in month three.",
    },
  },
  {
    id: "fruit-pop", name: ["Fruit", "Pop"], kind: "Puzzle", status: "Released", team: "6 people", time: "8 months", play: "", apple: "",
    summary: "Match three fruits, make long combos and clear the board.",
    made: ["The board, the matches and the combos", "A level editor for the designers", "Ads, in-app purchases and boosters"],
    story: {
      problem: "A designer had to ask a programmer for every new level.",
      work: "I built a level editor inside Unity. It plays a level 500 times and shows how hard it is.",
      result: "The team made 10 levels a day. Before, it made 2.",
      better: "I would save levels on a server from the start, so a fix does not need a store update.",
    },
  },
  {
    id: "tiny-drift", name: ["Tiny", "Drift"], kind: "Racing", status: "In progress", team: "Only me", time: "3 months", play: "", apple: "",
    summary: "Small cars, short races and long drifts. One thumb is enough.",
    made: ["Car driving and the drift score", "Computer drivers that make mistakes", "Smoke, tyre marks and camera"],
    story: {
      problem: "The game ran at 31 frames per second on cheap phones.",
      work: "I joined the trees into groups, reused the smoke, and made the shadows simpler.",
      result: "It now runs at 60 frames per second on the same phone.",
      better: "I would test on a cheap phone every week, not only at the end.",
    },
  },
];

/** The last screen: the two words beside the phone. */
export const goodbye: [string, string] = ["Let’s", "talk"];

/** The same game on the same cheap phone, before and after. `better` says which direction is good. */
export const speed = {
  name: ["Runs", "fast"] as [string, string],
  text: "Tiny Drift on a cheap phone with 3 GB of memory, before and after my work.",
  /** The phone shows this game with few frames first, and then with all of them. Use a video with 60 frames each second. */
  game: "tiny-drift",
  rows: [
    { name: "Frames each second", before: 31, after: 60, unit: "" },
    { name: "Download size", before: 148, after: 79, unit: " MB" },
    { name: "Time to start", before: 9, after: 3, unit: " seconds" },
  ],
};

export const skills = [
  { title: "The game", text: "Controls, enemies, levels, physics and effects that feel good on a small screen.", tools: "Unity 6, C#, URP, Shader Graph, DOTween" },
  { title: "The money", text: "Ads, in-app purchases, daily rewards and shops that do not annoy the player.", tools: "Unity IAP, AdMob, LevelPlay" },
  { title: "After release", text: "Events, updates and tests, so the game gets better with real player data.", tools: "Firebase, Remote Config, Addressables" },
  { title: "The team", text: "Clean code, small reviews, and builds that run without me.", tools: "Git, Unity Test Framework, Unity Build Automation" },
];

export const code = {
  name: ["Clean", "code"] as [string, string],
  text: "Roof Dash shows hundreds of coins, but it makes only 40. This code uses the same coins again, so the game never stops for a moment.",
  game: "roof-dash",
  file: "CoinPool.cs",
  /** Keep it to 10 short lines, so it fits on a phone. */
  lines: `public Coin Take(Vector3 place)
{
  if (free.Count == 0) Add();

  var coin = free.Dequeue();
  coin.transform.position = place;
  coin.gameObject.SetActive(true);
  return coin;
}`,
};

export const jobs = [
  { time: "2023 to now", title: "Unity Developer", place: "Studio name, city", text: "Say which games you made and how many people played them." },
  { time: "2020 to 2023", title: "Junior Game Developer", place: "Studio name, city", text: "Say what you learned to do alone." },
  { time: "2016 to 2020", title: "Degree in Computer Science", place: "College name, city", text: "" },
];

export const video = (id: string) => `/assets/v10/${id}.mp4`;
export const picture = (id: string) => `/assets/v10/${id}.jpg`;

/** Only for V11: the first words, the last words, and the name of the empty place beside the games. */
export const building = {
  hero: "I build mobile games",
  goodbye: "Let’s build yours",
  place: "Your game",
  steps: ["Plan", "Blocks", "Colours", "Game"],
  /** The part of each game that shows its problem and its fix. It has colours before the rest does. */
  story: { "roof-dash": "player", "fruit-pop": "level", "tiny-drift": "speed" } as Record<string, string>,
  /** For each skill, in the same order: which game to show, and which part of it keeps its colours. */
  skills: [
    { game: "roof-dash", part: "player" },
    { game: "fruit-pop", part: "booster" },
    { game: "fruit-pop", part: "level" },
    { game: "roof-dash", part: "coin" },
  ],
};
/** The small 3D world of a game. */
export const world = (id: string) => `/assets/v11/${id}.glb`;
