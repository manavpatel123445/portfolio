/* EVERYTHING V12 SAYS ABOUT YOU. The projects themselves (summary, problem, tools, link) are in projects.tsx. */
export const me = {
  name: "Manav Patel",
  role: "Web developer and software engineer in Ahmedabad, India.",
  hello: "This is how I learned to build websites, from the first evening to today.",
  job: "Now this is my job.",
  about: "I work at Yudiz Solutions as a junior full-stack developer.",
  /** What I use, in the order a page is built. */
  tools: [
    { part: "Front", uses: "React, Next.js, TypeScript, Tailwind CSS" },
    { part: "Back", uses: "Node.js, Express, MongoDB, Stripe" },
    { part: "Mobile", uses: "Flutter, Dart" },
  ],
  education: [
    { name: "B.Tech, Information Technology", place: "Ahmedabad Institute of Technology", mark: "CPI 7.35" },
    { name: "Diploma in Engineering, May 2023", place: "R.C. Technical Institute", mark: "CGPA 7.96" },
  ],
  goodbye: "What do we build next?",
};

/** The story between the projects. Every date and time is from the project's own history on GitHub. */
export const story = {
  first: { date: "17 July 2025", time: "17:26", title: "I start my first project.", text: "A shop where people rent cameras by the day. I build all of it: the pages, the server and the database." },
  camera: { solved: "So the server saves the order and the new number of cameras together, or it saves nothing." },
  /** The fixes that were saved on 23 September 2025. The clock, the sun and the laptop follow these times. */
  hard: {
    date: "23 September 2025", title: "The second one will not go online.",
    text: "The website, the server and the database must all work together. I fix one thing, and try again.",
    fixes: ["16:34", "16:43", "17:03", "17:17", "17:17", "17:45", "17:51", "17:59", "18:09", "18:16", "19:00"],
    after: "I came back the next day, and the day after.",
  },
  eventify: { date: "17 July 2026", time: "One year after the first evening", solved: "So the server remembers every message, and stops when it sees the same one again. The screen shows version 2, from December 2026." },
  plan: { date: "27 November 2026", time: "15:25", title: "This time, I write a plan.", text: "What it must do, how the parts fit, and why. It is there from the first day." },
  gearloop: { problem: "A longer rental costs less per day, so the price changes with the dates.", solved: "The item, the calendar and the total all ask one file for the price, so they always agree." },
};
