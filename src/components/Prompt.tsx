interface PromptProps {
  /** The command after the "$", e.g. "ls talks/". */
  children: React.ReactNode;
  className?: string;
}

/** A small terminal-style label, like `$ whoami`, shown above a heading. */
export function Prompt({ children, className = "" }: PromptProps) {
  return (
    <p className={`text-sm text-muted-foreground ${className}`}>
      <span className="text-accent" aria-hidden="true">$</span> {children}
    </p>
  );
}
