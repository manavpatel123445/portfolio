import { config } from "@/data/config";
import { me, story } from "@/data/me";
import all, { builtWith } from "@/data/projects";
import CopyEmail from "./copy";
import Story from "./story";

/** One screen of the story. `long` is how many screens you scroll before the next one comes. */
function Panel({ name, id, long = 1.35, light, children }: { name: string; id?: string; long?: number; light?: boolean; children: React.ReactNode }) {
  return (
    <section data-panel={name} id={id} className={`v12-panel v12-${name}`} data-paper={light ? "" : undefined} style={{ "--long": long } as React.CSSProperties}>
      <div className="v12-hold">
        <picture className="v12-still">
          <source media="(orientation: portrait)" srcSet={`/assets/v12/still-${name}-tall.webp`} />
          <img src={`/assets/v12/still-${name}.webp`} alt="" loading={name === "hello" ? "eager" : "lazy"} width={1600} height={1000} />
        </picture>
        <div className="v12-text">{children}</div>
      </div>
    </section>
  );
}

const When = ({ date, time }: { date: string; time?: React.ReactNode }) => <p data-item className="v12-when"><strong>{date}</strong>{time && <span>{time}</span>}</p>;

function Work({ id, problem, solved, when }: { id: string; problem?: string; solved: string; when?: { date: string; time: string } }) {
  const project = all.find((item) => item.id === id)!;
  return (
    <>
      {when && <When {...when} />}
      <h2 data-item>{project.title}</h2>
      <p data-item className="v12-lead">{project.summary}</p>
      <p data-item>{problem ?? project.problem} {solved}</p>
      <p data-item className="v12-made v12-part"><strong>My part</strong> {project.part}</p>
      <p data-item className="v12-made"><strong>Built with</strong> {builtWith(project)}.</p>
      {project.live && <p data-item><a className="v12-button" href={project.live} target="_blank" rel="noopener noreferrer">Open {project.title}</a></p>}
      {project.github && <p data-item><a className="v12-button" href={project.github} target="_blank" rel="noopener noreferrer">{project.title} on GitHub</a></p>}
    </>
  );
}

export default function V12Page() {
  const pictures = Object.fromEntries(all.map(({ id, src }) => [id, src]));
  const { first, hard, plan } = story;
  return (
    <Story fixes={hard.fixes} pictures={pictures}>
      <header className="v12-bar">
        <a href="#top">{me.name}</a>
        <nav aria-label="Page"><a href="#work">Projects</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
      </header>
      <main id="top">
        <Panel name="hello" long={1.25}>
          <h1 data-item>{me.name}</h1>
          <p data-item className="v12-lead">{me.role}</p>
          <p data-item>{me.hello} <span className="v12-tip">Scroll, and the clock starts.</span></p>
          <p data-item className="v12-buttons"><a className="v12-button" href={`mailto:${config.email}`}>Email me</a><a className="v12-button plain" href="#work">See the projects</a></p>
        </Panel>
        <Panel name="first">
          <When date={first.date} time={first.time} />
          <h2 data-item>{first.title}</h2>
          <p data-item className="v12-lead">{first.text}</p>
        </Panel>
        <Panel name="camera" id="work"><Work id="camera" solved={story.camera.solved} /></Panel>
        <Panel name="hard" long={2.9}>
          <When date={hard.date} time={<span data-clock>{hard.fixes[hard.fixes.length - 1]}</span>} />
          <h2 data-item>{hard.title}</h2>
          <p data-item className="v12-lead">{hard.text}</p>
          <p data-item className="v12-count"><strong data-count>{hard.fixes.length}</strong> of {hard.fixes.length} fixes that day</p>
          <p data-item><span data-late>{hard.after}</span></p>
        </Panel>
        <Panel name="eventify" light><Work id="eventify" solved={story.eventify.solved} when={story.eventify} /></Panel>
        <Panel name="plan" light>
          <When date={plan.date} time={plan.time} />
          <h2 data-item>{plan.title}</h2>
          <p data-item className="v12-lead">{plan.text}</p>
        </Panel>
        <Panel name="gearloop" light><Work id="gearloop" {...story.gearloop} /></Panel>
        <Panel name="today" id="about">
          <When date="Today" time={<span data-now suppressHydrationWarning />} />
          <h2 data-item>{me.job}</h2>
          <p data-item className="v12-lead">{me.about}</p>
          <dl data-item>
            {me.tools.map(({ part, uses }) => <div key={part}><dt>{part}</dt><dd>{uses}</dd></div>)}
          </dl>
          <ul data-item>
            {me.education.map(({ name, place, mark }) => <li key={name}><strong>{name}</strong> {place}, {mark}</li>)}
          </ul>
        </Panel>
        <Panel name="goodbye" id="contact" long={1}>
          <h2 data-item>{me.goodbye}</h2>
          <p data-item><a className="v12-mail" href={`mailto:${config.email}`}>{config.email}</a></p>
          <div data-item className="v12-buttons">
            <CopyEmail email={config.email} />
            {config.social.github && <a className="v12-button plain" href={config.social.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
            {config.social.linkedin && <a className="v12-button plain" href={config.social.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
          </div>
        </Panel>
      </main>
    </Story>
  );
}
