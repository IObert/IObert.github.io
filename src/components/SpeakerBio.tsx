import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { speakerBio } from "@/data/profile";

/**
 * A collapsed-by-default speaker bio for event organizers, with a copy button.
 * The text is only rendered when expanded (no hidden text in the page).
 */
export function SpeakerBio() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const panelId = useId();
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const copyBio = async () => {
    try {
      await navigator.clipboard.writeText(speakerBio);
      setCopied(true);
      clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Couldn't copy the bio",
        description: "Please select the text and copy it manually.",
      });
    }
  };

  return (
    <div className="mt-6">
      <Button
        type="button"
        variant="link"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="gap-1"
      >
        {open ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
        Speaker bio
      </Button>

      {open && (
        <Card id={panelId} className="mt-2 p-6 text-left animate-fade-in">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{speakerBio}</p>
          <Button type="button" variant="outline" size="sm" onClick={copyBio}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copied" : "Copy bio"}
          </Button>
          <span className="sr-only" aria-live="polite">
            {copied ? "Speaker bio copied to clipboard" : ""}
          </span>
        </Card>
      )}
    </div>
  );
}
