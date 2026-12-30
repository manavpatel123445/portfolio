"use client";
import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [said, setSaid] = useState("Copy email");
  const copy = () => navigator.clipboard.writeText(email).then(() => setSaid("Email copied"), () => setSaid("Could not copy"));
  return <button type="button" className="v12-button" onClick={copy} aria-live="polite">{said}</button>;
}
