import { developer, jobs, skills } from "@/data/game-developer";
import Show from "./show";

export default function V10Page() {
  return (
    <>
      <header className="v10-bar">
        <a href="#games" className="v10-me">{developer.name}</a>
        <nav aria-label="Page">
          <a href="#skills" className="v10-far">Skills</a><a href="#experience" className="v10-far">Experience</a>
          {developer.resume && <a href={developer.resume}>Resume</a>}
          <a href="#contact" className="v10-button small">Contact</a>
        </nav>
      </header>
      <main>
        <Show>
          <p className="v10-numbers">{developer.numbers}</p>
          <section id="skills" className="v10-section">
            <h2 className="v10-title">What I can do for a studio</h2>
            <dl className="v10-skills">
              {skills.map(({ title, text, tools }) => <div key={title}><dt>{title}</dt><dd className="v10-big">{text}</dd><dd>{tools}</dd></div>)}
            </dl>
          </section>
          <section id="experience" className="v10-section">
            <h2 className="v10-title">Experience</h2>
            <ol className="v10-jobs">
              {jobs.map(({ time, title, place, text }) => <li key={title}><p>{time}</p><div><h3>{title}</h3><p>{place}</p>{text && <p>{text}</p>}</div></li>)}
            </ol>
          </section>
        </Show>
      </main>
    </>
  );
}
