"use client";
import Link from "next/link";
import { useState } from "react";
import { config } from "@/data/config";
import { EDUCATION, EXPERIENCE, SKILLS } from "@/data/constants";
import { useFitName } from "@/lib/use-fit-name";
import { SOCIALS } from "../social/social-media-icons";
import Film from "./film";
import Intro from "./intro";
import Reveal, { Words } from "../motion/reveal";
import { Reading, Row } from "./moving";
import Skills, { USED } from "./skills";
import Wall from "./wall";

// CHANGE THE WORDS HERE. The switch at the top of the page chooses which set people read.
const FOR = {
  job: {
    choose: "I’m hiring", text: "I’m a full-stack and mobile developer. I build the whole product: the screen, the server and the data.",
    ask: "Have a job for me?", subject: "A job for you",
  },
  project: {
    choose: "I have a project", text: "Tell me what you need. I can build the website, the app, and the server behind them.",
    ask: "Have something to build?", subject: "A project for you",
  },
};
type Reader = keyof typeof FOR;
const NAME_HEIGHT = { wide: 0.24, phone: 0.17 };
const ABOUT = "I like to own the whole thing: the screen people touch, the server that answers, and the data that must stay correct.";

export default function V8Page() {
  const [reader, setReader] = useState<Reader>("job");
  return (
    <main className="v8-page">
      <Reveal />
      <Hero reader={reader} setReader={setReader} />
      <Row words={USED} />
      <Reading text={ABOUT} />
      <Film />
      <Skills />
      <Experience />
      <Contact reader={reader} />
    </main>
  );
}

const mail = (reader: Reader) => `mailto:${config.email}?subject=${encodeURIComponent(FOR[reader].subject)}`;

function Hero({ reader, setReader }: { reader: Reader; setReader: (reader: Reader) => void }) {
  const name = useFitName(NAME_HEIGHT);
  return (
    <Intro>
      <nav aria-label="Page" className="v8-nav">
        {[["Work", "#work"], ["Skills", "#skills"], ["Experience", "#experience"], ["Contact", "#contact"]].map(([title, href]) => <a key={href} href={href}>{title}</a>)}
      </nav>
      <h1 ref={name} aria-label={config.author} className="v8-name">
        {config.author.split(" ").map((word) => <span key={word} aria-hidden>{word}</span>)}
      </h1>
      <Wall />
      <div className="v8-hello">
        <p aria-live="polite">{FOR[reader].text}</p>
        <div className="v8-choice">
          <div role="group" aria-label="Who are you?" className="v8-switch">
            {(Object.keys(FOR) as Reader[]).map((key) => <button key={key} type="button" aria-pressed={key === reader} onClick={() => setReader(key)}>{FOR[key].choose}</button>)}
          </div>
          {reader === "job" ? <Link href="/resume" className="v8-button">View resume</Link> : <a href={mail(reader)} className="v8-button">Email me</a>}
        </div>
      </div>
    </Intro>
  );
}

function Experience() {
  return (
    <section id="experience" className="v8-section">
      <div className="v8-inner">
        <h2 className="v8-title" data-reveal="words"><Words text="Experience" /></h2>
        <ol className="v8-jobs">
          {EXPERIENCE.map(({ id, periods, title, company, description, skills }) => (
            <li key={id} data-reveal>
              <p data-item>{periods.map(({ start, end }) => `${start} to ${end.toLowerCase()}`).join(", ")}</p>
              <div>
                <h3 data-item>{title}</h3><p data-item>{company}</p>
                <ul>{description.map((text) => <li key={text} data-item>{text}</li>)}</ul>
                <p className="v8-small" data-item>{skills.map((skill) => SKILLS[skill].label).join(", ")}</p>
              </div>
            </li>
          ))}
          {EDUCATION.map(({ title, place, period }) => <li key={title} data-reveal><p>{period}</p><div><h3>{title}</h3><p>{place}</p></div></li>)}
        </ol>
      </div>
    </section>
  );
}

function Contact({ reader }: { reader: Reader }) {
  const [label, setLabel] = useState("Copy email");
  const copy = async () => {
    try { await navigator.clipboard.writeText(config.email); setLabel("Email copied"); } catch { setLabel("Select the email to copy it"); }
    setTimeout(() => setLabel("Copy email"), 2000);
  };
  const { type, reply, time } = config.job;
  const facts = [["Looking for", type], ["I reply", reply], ["My time", time]].filter(([, text]) => text);
  return (
    <footer id="contact" className="v8-contact v8-dark">
      <h2 className="v8-title v8-ask" data-reveal="words"><Words text={FOR[reader].ask} /></h2>
      <a href={mail(reader)} className="v8-mail">{config.email}</a>
      <div className="v8-buttons">
        <button type="button" className="v8-button" onClick={copy}><span aria-live="polite">{label}</span></button>
        <Link href="/resume" className="v8-button plain">View resume</Link>
        {SOCIALS.map(({ name, href }) => <a key={name} href={href} target="_blank" rel="noopener" className="v8-button plain">{name}</a>)}
      </div>
      {facts.length > 0 && <dl className="v8-facts">{facts.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>}
      <Credit />
    </footer>
  );
}

export const Credit = () => (
  <p className="v8-credit">
    {config.author}, {config.location}. Built on code from <a href="https://github.com/Naresh-Khatri/3d-portfolio" target="_blank" rel="noopener">3D Portfolio by Naresh Khatri</a>.
  </p>
);
