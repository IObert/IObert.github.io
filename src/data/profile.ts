// Facts shown on the site. The JSON-LD Person data is built from these too,
// so structured data never claims anything the page does not show.

export interface SocialLink {
  name: "GitHub" | "X" | "LinkedIn";
  url: string;
}

export const profile = {
  name: "Marius Obert",
  jobTitle: "Developer Evangelist",
  employer: "Twilio",
  city: "Munich",
  country: "Germany",
  countryCode: "DE",
  portrait: "/Marius_2-0.webp",
  email: "contact@iobert.me",
};

export const socialLinks: SocialLink[] = [
  { name: "GitHub", url: "https://github.com/IObert/" },
  { name: "X", url: "https://x.com/IObert_/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/mariusobert/" },
];

export const speakerBio =
  "Marius Obert builds AI agents for voice and messaging, and teaches developers how to do it. He is a Developer Evangelist at Twilio, based in Munich. Before that, he spent ten years at SAP, where he focused on enterprise frontend development and co-wrote a book about it. On stage and in workshops, he favors hands-on examples over theory.";
