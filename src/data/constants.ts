// SKILLS: 24 keys, 6 per row, in the order you see them on the 3D keyboard.
// Row 1 is mobile, rows 2 and 3 are backend, row 4 is website.
export enum SkillNames {
  REACT_NATIVE = "reactnative",
  EXPO = "expo",
  FLUTTER = "flutter",
  KOTLIN = "kotlin",
  SWIFT = "swift",
  FIREBASE = "firebase",
  NODEJS = "nodejs",
  EXPRESS = "express",
  POSTGRES = "postgres",
  MONGODB = "mongodb",
  REDIS = "redis",
  SQLITE = "sqlite",
  DOCKER = "docker",
  NGINX = "nginx",
  AWS = "aws",
  CLOUDFLARE = "cloudflare",
  LINUX = "linux",
  GIT = "git",
  JS = "js",
  TS = "ts",
  REACT = "react",
  NEXTJS = "nextjs",
  TAILWIND = "tailwind",
  VUE = "vue",
}
export type Layer = "mobile" | "backend" | "web";
export const LAYERS: Record<Layer, { label: string; color: string; glow: string }> = {
  mobile: { label: "Mobile app", color: "#7c5cff", glow: "#4526c9" },
  backend: { label: "Backend", color: "#0fa37a", glow: "#066149" },
  web: { label: "Website", color: "#2b7fff", glow: "#0d4cc0" },
};
export type Skill = {
  id: number;
  name: string;
  label: string;
  shortDescription: string;
  layer: Layer;
  color: string;
  icon: string;
  keyboardIcon?: string;
  keyboardColor?: string;
  shortcut?: string;
};
const key = (id: number, name: string, label: string, shortDescription: string, logo: string, layer: Layer): Skill => ({
  id, name, label, shortDescription, layer,
  color: LAYERS[layer].color,
  icon: `/assets/keyboard/logos/${logo}.svg`,
});
export const SKILLS: Record<SkillNames, Skill> = {
  [SkillNames.REACT_NATIVE]: key(1, "reactnative", "React Native", "One codebase for iPhone and Android", "react", "mobile"),
  [SkillNames.EXPO]: key(2, "expo", "Expo", "Builds, updates and store releases", "expo", "mobile"),
  [SkillNames.FLUTTER]: key(3, "flutter", "Flutter", "Smooth apps from a single codebase", "flutter", "mobile"),
  [SkillNames.KOTLIN]: key(4, "kotlin", "Kotlin", "Native Android features", "kotlin", "mobile"),
  [SkillNames.SWIFT]: key(5, "swift", "Swift", "Native iPhone features", "swift", "mobile"),
  [SkillNames.FIREBASE]: key(6, "firebase", "Firebase", "Sign-in, push messages and live data", "firebase", "mobile"),
  [SkillNames.NODEJS]: key(7, "nodejs", "Node.js", "APIs and background jobs", "nodejs", "backend"),
  [SkillNames.EXPRESS]: key(8, "express", "Express", "Small, clear web services", "express", "backend"),
  [SkillNames.POSTGRES]: key(9, "postgres", "PostgreSQL", "Data that has to stay correct", "postgres", "backend"),
  [SkillNames.MONGODB]: key(10, "mongodb", "MongoDB", "Flexible documents at scale", "mongodb", "backend"),
  [SkillNames.REDIS]: key(11, "redis", "Redis", "Queues, caching and rate limits", "redis", "backend"),
  [SkillNames.SQLITE]: key(12, "sqlite", "SQLite", "Storage that works offline", "sqlite", "backend"),
  [SkillNames.DOCKER]: key(13, "docker", "Docker", "The same setup on every machine", "docker", "backend"),
  [SkillNames.NGINX]: key(14, "nginx", "Nginx", "Routing and secure connections", "nginx", "backend"),
  [SkillNames.AWS]: key(15, "aws", "AWS", "Hosting, files and scaling", "aws", "backend"),
  [SkillNames.CLOUDFLARE]: key(16, "cloudflare", "Cloudflare", "Fast delivery and protection", "cloudflare", "backend"),
  [SkillNames.LINUX]: key(17, "linux", "Linux", "Servers I can set up and fix", "linux", "backend"),
  [SkillNames.GIT]: key(18, "git", "Git", "Clean history and safe releases", "git", "backend"),
  [SkillNames.JS]: key(19, "js", "JavaScript", "The base of everything on the web", "js", "web"),
  [SkillNames.TS]: key(20, "ts", "TypeScript", "Catches mistakes before users do", "ts", "web"),
  [SkillNames.REACT]: key(21, "react", "React", "Interfaces built from clear parts", "react", "web"),
  [SkillNames.NEXTJS]: key(22, "nextjs", "Next.js", "Fast sites that search engines read", "nextjs", "web"),
  [SkillNames.TAILWIND]: key(23, "tailwind", "Tailwind CSS", "Consistent design, quickly", "tailwind", "web"),
  [SkillNames.VUE]: key(24, "vue", "Vue", "Light, friendly web apps", "vue", "web"),
};

export type Experience = {
  id: number;
  periods: { start: string; end: string }[];
  title: string;
  company: string;
  description: string[];
  skills: SkillNames[];
};

// SAMPLE: replace with your real jobs, newest first.
export const EXPERIENCE: Experience[] = [
  {
    id: 1,
    periods: [{ start: "2024", end: "Present" }],
    title: "Full-stack Developer",
    company: "Company name, city",
    description: [
      "Say what you own and who uses it.",
      "Add one thing you made faster, safer or simpler, with the number.",
      "Name the hardest problem you solved here.",
    ],
    skills: [SkillNames.REACT_NATIVE, SkillNames.NODEJS, SkillNames.POSTGRES, SkillNames.NEXTJS, SkillNames.DOCKER],
  },
  {
    id: 2,
    periods: [{ start: "2022", end: "2024" }],
    title: "Mobile App Developer",
    company: "Company name, city",
    description: ["Name the apps you shipped and the stores they are in.", "Add downloads, rating or number of users."],
    skills: [SkillNames.FLUTTER, SkillNames.KOTLIN, SkillNames.FIREBASE],
  },
];

export const EDUCATION = [{ title: "Your degree", place: "Your college", period: "2018 to 2022" }];
