import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SocialIcons } from "@/components/SocialIcons";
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
      <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 gradient-bg opacity-10" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />

        {/* Content */}
        <div className="container relative z-10 py-12 md:py-24">
          <Card className="max-w-2xl mx-auto p-8 md:p-12 glass animate-fade-in-up">
            {/* Profile Picture */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div
                  className="w-32 h-32 md:w-40 md:h-40 rounded-full gradient-bg p-1 cursor-pointer"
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
                    className="w-full h-full rounded-full bg-card flex items-center justify-center text-4xl md:text-5xl font-bold gradient-text transition-transform duration-500"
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
                {/* <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-success rounded-full border-4 border-card" /> */}
              </div>
            </div>

            {/* Name & Location */}
            <div className="text-center mb-6">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">Marius Obert</h1>
              <div className="flex items-center justify-center gap-1 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span className="city text-sm">Munich, Germany</span>
              </div>
            </div>

            {/* Titles */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {["Developer Evangelist", "Software Engineer", "Speaker", "Author", "Trainer"].map((title) => (
                <span
                  key={title}
                  className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                >
                  {title}
                </span>
              ))}
            </div>

            {/* Bio */}
            <p className="text-center text-muted-foreground mb-8 leading-relaxed">
              I build AI agents for voice and messaging, and teach developers how
              to do it. I'm a Developer Evangelist at Twilio, based in Munich.
            </p>
            <p className="text-center text-muted-foreground mb-8 leading-relaxed">
              Before that, I spent ten years at SAP, where I got deep into
              enterprise frontend development and co-wrote a book about it. Along
              the way, I worked as a UI developer in Silicon Valley, fell for
              JavaScript and Node.js, and survived countless{" "}
              <a
                href="https://giphy.com/gifs/frustrated-annoyed-programming-yYSSBtDgbbRzq"
                target="_blank"
                rel="noopener noreferrer"
              >
                battles with CSS
              </a>
              .
            </p>
            <p className="text-center text-muted-foreground mb-8 leading-relaxed">
              I'm originally from the{" "}
              <a
                href="https://www.twitch.tv/blackforest_wildlife"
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
              <SocialIcons iconSize={22} />
            </div>

            {/* CTA Button */}
            <div className="flex justify-center">
              <Button asChild size="lg" className="gap-2 hover-lift">
                <a href="mailto:contact@iobert.me">
                  <Mail className="w-4 h-4" />
                  Contact Me
                </a>
              </Button>
            </div>
          </Card>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-linear-to-t from-background to-transparent" />
      </section>

      {/* Highlights */}
      {highlights.length > 0 && (
        <section className="pb-16 md:pb-24" aria-labelledby="highlights-heading">
          <div className="container">
            <h2 id="highlights-heading" className="text-2xl md:text-3xl font-bold text-center mb-8">
              Highlights
            </h2>
            <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
              {highlights.map((item) => {
                const Icon = highlightIcons[item.kind];
                // Everything opens in a new tab except a link to another page
                // of this site (slides are PDFs, so they open in a new tab too).
                const newTab = !/^\/[a-z-]*$/.test(item.url);
                return (
                  <Card key={item.kind} className="flex flex-col p-6 hover-lift">
                    <div className="flex items-center gap-2 mb-3 text-xs font-medium text-primary uppercase tracking-wider">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {item.kind}
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <div className="flex-1 mb-4">
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {item.detail}
                      </p>
                    </div>
                    <a
                      href={item.url}
                      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex items-center gap-1 text-sm text-primary font-medium hover:underline mt-auto"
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
