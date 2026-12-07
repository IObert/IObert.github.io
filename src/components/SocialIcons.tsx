import { socialLinks } from "@/data/profile";
import { FaGithub as Github, FaTwitter as Twitter, FaLinkedinIn as Linkedin } from "react-icons/fa";

interface SocialIconsProps {
  className?: string;
  iconSize?: number;
}

const icons = { GitHub: Github, X: Twitter, LinkedIn: Linkedin };

export function SocialIcons({ className = "", iconSize = 20 }: SocialIconsProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {socialLinks.map((social) => {
        const Icon = icons[social.name];
        return (
          <a
            key={social.name}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-primary transition-colors duration-200 p-2 rounded-lg hover:bg-secondary"
            aria-label={social.name}
          >
            <Icon size={iconSize} />
          </a>
        );
      })}
    </div>
  );
}
