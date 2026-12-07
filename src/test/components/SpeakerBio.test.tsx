import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SpeakerBio } from "@/components/SpeakerBio";
import { speakerBio } from "@/data/profile";

describe("SpeakerBio", () => {
  it("is collapsed by default, with the text not in the page", () => {
    render(<SpeakerBio />);
    const toggle = screen.getByRole("button", { name: /speaker bio/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(speakerBio)).not.toBeInTheDocument();
  });

  it("expands via a real button (keyboard operable) and copies the bio", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    render(<SpeakerBio />);
    const toggle = screen.getByRole("button", { name: /speaker bio/i });
    expect(toggle.tagName).toBe("BUTTON");
    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(toggle.getAttribute("aria-controls")!);
    expect(panel).toHaveTextContent(speakerBio);

    fireEvent.click(screen.getByRole("button", { name: /copy bio/i }));
    expect(writeText).toHaveBeenCalledWith(speakerBio);
    await waitFor(() => expect(screen.getByRole("button", { name: /copied/i })).toBeInTheDocument());
  });
});
