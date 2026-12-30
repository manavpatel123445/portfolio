import { type Layer, SKILLS, SkillNames as S } from "./constants";

export type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  /** The one picture of this project. Every design uses it. */
  src: string;
  layers: Layer[];
  stack: S[];
  /** Tools that have no key on the V1 keyboard. */
  tools?: string[];
  problem: string;
  part: string;
  /** The same work as short lines, for V8. */
  did: string[];
  result: string;
  /** The light behind the keyboard. Dark enough for white text. */
  color: string;
  /** Add this to give the project a full screen: one request, step by step, lighting each key. */
  flow?: { action: string; steps: { key: S; text: string }[] };
  live?: string;
  github?: string;
};

// YOUR PROJECTS, from github.com/manavpatel123445. The first one is shown first.
const projects: Project[] = [
  {
    id: "gearloop", title: "GearLoop", category: "Website, still being built", src: "/assets/v2/gearloop-web.webp",
    summary: "Rent a camera, a console or a drone from someone near you, by the day.",
    layers: ["web"], stack: [S.NEXTJS, S.REACT, S.TS, S.TAILWIND, S.CLOUDFLARE],
    color: "#06664c", github: "https://github.com/manavpatel123445/rentxplay-FE",
    flow: { action: "Pick the dates", steps: [
      { key: S.NEXTJS, text: "A renter opens an item." },
      { key: S.REACT, text: "The calendar crosses out the booked days." },
      { key: S.TS, text: "The price drops for a longer rental." },
      { key: S.REACT, text: "The total shows rent, fee and deposit." },
    ] },
    problem: "Good gadgets sit unused at home while someone nearby needs one for a weekend.",
    part: "The website for computer and phone: search, booking calendar, listing form, photo uploads and Google sign-in.",
    did: ["Search by item, area and dates", "Booking calendar with the full price", "Form to list an item, with photos", "Sign-in with email or Google"],
    result: "Still being built. The website came first, and the booking API is next.",
  },
  {
    id: "eventify", title: "EventifyX", category: "Website and backend", src: "/assets/v2/eventify-web.webp",
    summary: "Find an event, pay for a seat, and get a ticket with a QR code.",
    layers: ["web", "backend"], stack: [S.REACT, S.TS, S.TAILWIND, S.NODEJS, S.EXPRESS, S.MONGODB, S.REDIS, S.DOCKER], tools: ["Stripe"],
    color: "#4a22d4", github: "https://github.com/manavpatel123445/EventifyX",
    flow: { action: "Buy a ticket", steps: [
      { key: S.REACT, text: "A buyer picks a ticket and a date." },
      { key: S.EXPRESS, text: "The server checks the price and what is left." },
      { key: S.NODEJS, text: "Stripe takes the payment and sends a signed message." },
      { key: S.MONGODB, text: "The sale and the QR ticket are saved together." },
      { key: S.REACT, text: "The ticket is on the buyer's page." },
    ] },
    problem: "A payment message can arrive two times, but the buyer must get the tickets only once.",
    part: "All of it: the website, the organiser and admin dashboards, the API, the database and the Stripe payments.",
    did: ["The event website", "Dashboards for organisers and admins", "The API and the database", "Stripe payments and QR tickets"],
    result: "83 commits in 11 months, all my own work.",
  },
  {
    id: "camera", title: "Camera Rental", category: "Website and backend", src: "/assets/v2/camera-web.webp",
    summary: "A shop where people rent cameras, lenses and accessories by the day.",
    layers: ["web", "backend"], stack: [S.REACT, S.TS, S.TAILWIND, S.NODEJS, S.EXPRESS, S.MONGODB],
    color: "#0b4fc4", live: "https://camera-rental-one.vercel.app",
    // Its code has real passwords in backend/.env. Change those passwords and delete the file, then remove the // below.
    // github: "https://github.com/manavpatel123445/Camera-Rental",
    flow: { action: "Rent a camera", steps: [
      { key: S.REACT, text: "A customer picks a camera and dates." },
      { key: S.EXPRESS, text: "The server checks how many are left." },
      { key: S.MONGODB, text: "The order and the new count are saved together." },
      { key: S.REACT, text: "The order is on the admin dashboard." },
    ] },
    problem: "When two people want the last camera, only one of them can have it.",
    part: "All of it: the shop, the rental API, the database, and the admin dashboard for stock, orders and users.",
    did: ["The rental shop website", "The rental API and the database", "Admin dashboard for stock, orders and users"],
    result: "75 commits in 7 months, all my own work.",
  },
];
/** Everything a project is made with, as one line of text. */
export const builtWith = ({ stack, tools = [] }: Project) => [...stack.map((name) => SKILLS[name].label), ...tools].join(", ");
export default projects;
