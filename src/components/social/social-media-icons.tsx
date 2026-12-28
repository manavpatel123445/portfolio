import { Button } from "@/components/ui/button";
import { config } from "@/data/config";
import { SiGithub, SiLinkedin } from "react-icons/si";

export const SOCIALS = [
  { name: "GitHub", href: config.social.github, Icon: SiGithub },
  { name: "LinkedIn", href: config.social.linkedin, Icon: SiLinkedin },
].filter((s) => s.href);

export default function SocialMediaButtons() {
  if (!SOCIALS.length) return null;
  return (
    <div className="z-10">
      {SOCIALS.map(({ name, href, Icon }) => (
        <Button key={name} variant="ghost" asChild>
          <a href={href} target="_blank" rel="noopener" aria-label={name}><Icon size={22} /></a>
        </Button>
      ))}
    </div>
  );
}
