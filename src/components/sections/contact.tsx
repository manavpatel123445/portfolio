"use client";
import { Words } from "../motion/reveal";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { config } from "@/data/config";
import { SOCIALS } from "../social/social-media-icons";

export default function ContactSection() {
  const [label, setLabel] = useState("Copy email");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(config.email);
      setLabel("Email copied");
    } catch {
      setLabel("Select the email to copy it");
    }
    setTimeout(() => setLabel("Copy email"), 2000);
  };
  return (
    <section id="contact" className="relative mx-auto flex min-h-[calc(100svh-9.5rem)] max-w-[1600px] flex-col justify-start px-5 pb-[18svh] pt-20 lg:min-h-[100svh] lg:justify-center lg:px-10 lg:py-24">
      <h2 data-reveal="words" className="text-[clamp(3.4rem,9.2vw,9.5rem)] font-extrabold leading-[0.96]"><Words text="Hiring?" /><br /><Words text="Let&apos;s talk." /></h2>
      <a href={`mailto:${config.email}`} className="mt-8 w-fit max-w-full break-words font-display text-[clamp(1.3rem,2.6vw,2.4rem)] font-semibold underline decoration-2 underline-offset-8 hover:decoration-4 lg:mt-12">
        {config.email}
      </a>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button size="lg" onClick={copy}>{label}</Button>
        <Button size="lg" variant="outline" asChild><Link href="/resume">View resume</Link></Button>
        {SOCIALS.map(({ name, href }) => (
          <Button key={name} size="lg" variant="outline" asChild><a href={href} target="_blank" rel="noopener">{name}</a></Button>
        ))}
      </div>
    </section>
  );
}
