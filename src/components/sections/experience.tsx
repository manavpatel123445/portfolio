import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, SKILLS } from "@/data/constants";

export default function ExperienceSection() {
  return (
    <section id="experience" className="pointer-events-auto relative z-10 bg-background px-5 py-24 lg:px-10 lg:py-36">
      <div className="mx-auto max-w-[1520px]">
        <p className="max-w-[30ch] font-display text-[clamp(1.6rem,3.6vw,3.4rem)] font-semibold leading-[1.15] tracking-tight">{config.about}</p>
        <h2 className="mb-10 mt-24 text-xl font-semibold text-muted-foreground lg:mt-36">Experience</h2>
        <ol className="border-t border-border">
          {EXPERIENCE.map((job) => (
            <li key={job.id} className="grid gap-5 border-b border-border py-10 lg:grid-cols-12 lg:gap-10 lg:py-14">
              <div className="lg:col-span-7">
                <h3 className="text-[clamp(1.7rem,3.6vw,3.4rem)] font-extrabold leading-[1.02]">{job.title}</h3>
                <p className="mt-3 text-lg text-muted-foreground">
                  {job.company}, {job.periods.map(({ start, end }) => `${start} to ${end.toLowerCase()}`).join(", ")}
                </p>
              </div>
              <div className="lg:col-span-5">
                <ul className="grid gap-3 text-lg leading-snug">
                  {job.description.map((point) => <li key={point}>{point}</li>)}
                </ul>
                <p className="mt-5 text-muted-foreground">{job.skills.map((name) => SKILLS[name].label).join(", ")}</p>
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
