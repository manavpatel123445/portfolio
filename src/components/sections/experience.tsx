import { Words } from "../motion/reveal";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, SKILLS } from "@/data/constants";

export default function ExperienceSection() {
  return (
    <section id="experience" className="pointer-events-auto relative z-10 bg-background px-5 py-24 lg:px-10 lg:py-36">
      <div className="mx-auto max-w-[1520px]">
        <h2 data-reveal="words" className="text-[clamp(3.2rem,9.2vw,9.5rem)] font-extrabold leading-[0.95]"><Words text="Experience" /></h2>
        <div data-reveal className="mb-14 mt-8 lg:mb-24 lg:mt-12"><p className="max-w-[44ch] text-xl leading-snug text-white/85 lg:text-2xl">{config.about}</p></div>
        <ol className="border-t border-border">
          {EXPERIENCE.map((job) => (
            <li key={job.id} data-reveal className="grid gap-5 border-b border-border py-10 lg:grid-cols-12 lg:gap-10 lg:py-14">
              <div className="lg:col-span-7">
                <h3 data-item className="text-[clamp(1.7rem,3.6vw,3.4rem)] font-extrabold leading-[1.02]">{job.title}</h3>
                <p data-item className="mt-3 text-lg text-muted-foreground">
                  {job.company}, {job.periods.map(({ start, end }) => `${start} to ${end.toLowerCase()}`).join(", ")}
                </p>
              </div>
              <div className="lg:col-span-5">
                <ul className="grid gap-3 text-lg leading-snug">
                  {job.description.map((point) => <li key={point} data-item>{point}</li>)}
                </ul>
                <p data-item className="mt-5 text-muted-foreground">{job.skills.map((name) => SKILLS[name].label).join(", ")}</p>
              </div>
            </li>
          ))}
          {EDUCATION.map(({ title, place, period }) => (
            <li key={title} className="grid gap-2 border-b border-border py-8 text-lg lg:grid-cols-12 lg:gap-10">
              <h3 className="text-xl font-bold lg:col-span-7">{title}</h3>
              <p className="text-muted-foreground lg:col-span-5">{place}, {period}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
