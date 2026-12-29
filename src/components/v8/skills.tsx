"use client";
import { Words } from "../motion/reveal";
import { motion } from "motion/react";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { SKILLS } from "@/data/constants";
import projects from "@/data/projects";

/** Every skill that is in a project. */
export const USED = [...new Set(projects.flatMap(({ stack, tools = [] }) => [...stack.map((name) => SKILLS[name].label), ...tools]))];
const others = Object.values(SKILLS).map(({ label }) => label).filter((label) => !USED.includes(label));
const uses = (id: string, skill: string) => {
  const project = projects.find((item) => item.id === id)!;
  return project.stack.some((name) => SKILLS[name].label === skill) || !!project.tools?.includes(skill);
};
const MOUSE = "(pointer: fine) and (prefers-reduced-motion: no-preference)";
const watchMouse = (changed: () => void) => {
  const query = window.matchMedia(MOUSE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const TILT = [-3, 2, -1.5, 3, -2, 1, 2.5, -2.5, 1.5, -1, 2];

/** Press a skill to see the projects that use it. With a mouse you can also throw the skills around. */
export default function Skills() {
  const area = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const [skill, setSkill] = useState("React");
  const mouse = useSyncExternalStore(watchMouse, () => window.matchMedia(MOUSE).matches, () => false);

  return (
    <section id="skills" className="v8-section">
      <div className="v8-inner">
        <h2 className="v8-title" data-reveal="words"><Words text="Skills" /></h2>
        <p className="v8-lead">Press a skill to see where I used it.{mouse && " You can move them too."}</p>
        <div ref={area} className="v8-chips">
          {USED.map((name, index) => (
            <motion.button
              key={name} type="button" aria-pressed={skill === name} className="v8-chip" style={{ rotate: TILT[index % TILT.length] }}
              drag={mouse} dragConstraints={area} dragElastic={0.2} whileDrag={{ scale: 1.08, zIndex: 5 }}
              onPointerDown={() => { moved.current = false; }} onDragStart={() => { moved.current = true; }}
              onClick={() => { if (!moved.current) setSkill(name); }}
            >
              {name}
            </motion.button>
          ))}
        </div>
        <ul className="v8-uses" data-reveal aria-live="polite">
          {projects.map(({ id, title }) => {
            const on = uses(id, skill);
            return (
              <li key={id}>
                <Link href={`/v8/${id}`} data-on={on}>
                  <strong>{title}</strong><span>{on ? `Uses ${skill}` : `No ${skill} here`}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        {others.length > 0 && <p className="v8-also"><strong>I also work with</strong> {others.join(", ")}.</p>}
      </div>
    </section>
  );
}
