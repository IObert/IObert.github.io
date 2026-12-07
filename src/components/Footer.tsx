import { SocialIcons } from "./SocialIcons";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background">
      <div className="container py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* The prerendered year is the build year; the browser may differ. */}
        <p className="text-sm text-muted-foreground" suppressHydrationWarning>
          © {currentYear} Marius Obert. All rights reserved.
        </p>
        <SocialIcons iconSize={18} />
      </div>
    </footer>
  );
}
