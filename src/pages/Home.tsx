import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SocialIcons } from "@/components/SocialIcons";
import { Prompt } from "@/components/Prompt";
import { BookOpen, Code, ExternalLink, Mail, MapPin, Mic } from "lucide-react";
import { highlights, type Highlight } from "@/data/highlights";
import { usePageMeta } from "@/hooks/usePageMeta";
import { PAGES } from "@/lib/seo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState } from "react";

const highlightIcons: Record<Highlight["kind"], typeof Code> = {
  Project: Code,
  Talk: Mic,
  Book: BookOpen,
};

export default function Home() {
  usePageMeta(PAGES.home);
  const [profileBrightness, setProfileBrightness] = useState(1);
  const [isFlipping, setIsFlipping] = useState(false);
  return (
    <Layout>

      {/* Hero Section */}
      <section>
        <div className="container py-16 md:py-28">
          <Card className="max-w-3xl mx-auto px-6 py-10 md:p-14 animate-fade-in-up">
            {/* Profile Picture */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div
                  className="w-28 h-28 md:w-32 md:h-32 rounded-full border border-border p-1 cursor-pointer"
                  onMouseEnter={() => {
                    let brightness = 1;
                    const interval = setInterval(() => {
                      brightness -= 0.02;
                      if (brightness <= 0) {
                        brightness = 0;
                        setIsFlipping(true);
                        setTimeout(() => {
                          setIsFlipping(false);
                          brightness = 1;
                          setProfileBrightness(1);
                          clearInterval(interval);
                        }, 600);
                      }
                      setProfileBrightness(brightness);
                    }, 20);
                  }}
                  onMouseLeave={() => {
                    setProfileBrightness(1);
                  }}
                >
                  <div
                    className="w-full h-full rounded-full bg-card flex items-center justify-center transition-transform duration-500"
                    style={{
                      transform: isFlipping ? 'rotateY(180deg)' : 'rotateY(0deg)',
                      transformStyle: 'preserve-3d'
                    }}
                  >
                    <img
                      src="/Marius_2-0.webp"
                      alt="Marius Obert"
                      width={480}
                      height={480}
                      fetchPriority="high"
                      className="w-full h-full rounded-full object-cover transition-all duration-75"
                      style={{
                        filter: `brightness(${profileBrightness})`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Name & Location */}
            <div className="text-center mb-6">
              <Prompt className="mb-3">whoami</Prompt>
              <h1 className="text-3xl md:text-4xl mb-3">Marius Obert</h1>
              <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span className="city text-sm">Munich, Germany</span>
              </div>
            </div>

            {/* Titles */}
            <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-10 text-sm text-primary">
              {["Developer Evangelist", "Software Engineer", "Speaker", "Author", "Trainer"].map((title) => (
                <li
                  key={title}
                  className="after:ml-3 after:text-muted-foreground/40 after:content-['/'] last:after:content-none"
                >
                  {title}
                </li>
              ))}
            </ul>

            {/* Bio */}
            <p className="max-w-xl mx-auto text-center text-muted-foreground mb-6 leading-relaxed">
              I build AI agents for voice and messaging, and teach developers how
              to do it. I'm a Developer Evangelist at Twilio, based in Munich.
            </p>
            <p className="max-w-xl mx-auto text-center text-muted-foreground mb-6 leading-relaxed">
              Before that, I spent ten years at SAP, where I got deep into
              enterprise frontend development and co-wrote a book about it. Along
              the way, I worked as a UI developer in Silicon Valley, fell for
              JavaScript and Node.js, and survived countless{" "}
              <a
                href="https://giphy.com/gifs/frustrated-annoyed-programming-yYSSBtDgbbRzq"
                className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                battles with CSS
              </a>
              .
            </p>
            <p className="max-w-xl mx-auto text-center text-muted-foreground mb-10 leading-relaxed">
              I'm originally from the{" "}
              <a
                href="https://www.twitch.tv/blackforest_wildlife"
                className="text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Black Forest
              </a>
              . On stage, in workshops or through hands-on prototypes, I love
              exchanging ideas with other developers and finding out what new
              technology can really do.
            </p>

            {/* Social Icons */}
            <div className="flex justify-center mb-6">
              <SocialIcons iconSize={20} />
            </div>

            {/* CTA Button */}
            <div className="flex justify-center">
              <Button asChild size="lg" className="gap-2">
                <a href="mailto:contact@iobert.me">
                  <Mail className="w-4 h-4" />
                  Contact Me
                </a>
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Highlights */}
      {highlights.length > 0 && (
        <section className="pb-20 md:pb-28" aria-labelledby="highlights-heading">
          <div className="container">
            <div className="text-center mb-10">
              <Prompt className="mb-2">cat highlights.md</Prompt>
              <h2 id="highlights-heading" className="text-2xl md:text-3xl">
                Highlights
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
              {highlights.map((item) => {
                const Icon = highlightIcons[item.kind];
                // Everything opens in a new tab except a link to another page
                // of this site (slides are PDFs, so they open in a new tab too).
                const newTab = !/^\/[a-z-]*$/.test(item.url);
                return (
                  <Card key={item.kind} className="flex flex-col p-6 card-hover">
                    <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground uppercase tracking-wider">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {item.kind}
                    </div>
                    <h3 className="text-lg mb-2">{item.title}</h3>
                    <div className="flex-1 mb-4">
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {item.detail}
                      </p>
                    </div>
                    <a
                      href={item.url}
                      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline mt-auto"
                    >
                      {item.linkLabel}
                      {newTab && <ExternalLink className="w-4 h-4" aria-hidden="true" />}
                    </a>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
