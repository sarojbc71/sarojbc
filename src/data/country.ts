/** Copy for one country landing page (rendered by components/CountryLanding.astro). */
export type Tone = "yellow" | "lilac" | "mint";
export type Colour = Tone | "orange" | "white";
/** Desktop space above and below a section, in px. */
export type Pad = [top: number, bottom: number];
/** Space above and below a `.spaced` section on desktop; global.css shrinks it on tablet and mobile. */
export const space = ([top, bottom]: Pad = [120, 120]) => `--pt:${top}px;--pb:${bottom}px`;

export interface CountryHero {
  title: string;
  text: string;
  /** Third label on the photo; the other two are the same on every page. */
  tag: { text: string; colour: Colour; x: number; y: number; my?: number };
  /** Words on the scrolling strip. */
  tape: string[];
  /** Background behind the photo. */
  frame: Colour;
  alt: string;
}

export type Section =
  | { type: "edge"; n: 1 | 2 | 3 | 4 | 5 | 6 }
  | { type: "projects"; titles?: string[]; cream?: boolean; pad?: Pad }
  | { type: "reviews"; first: string[]; pad?: Pad }
  | { type: "together"; pill: string; heading: [string, string]; text: string; button: [label: string, href: string]; lilac?: boolean; pad?: Pad }
  | { type: "quote"; items: [name: string, text: string][]; pad?: Pad }
  | {
      type: "hours";
      heading: string;
      intro: string;
      /** `from` is the first shared hour as a decimal: 9.25 is 9:15 AM. */
      rows: [place: string, zone: string, from: number, label: string, colour: Colour][];
      note: string;
    }
  | { type: "why"; heading: string; intro: string; items: [icon: string, colour: Colour, name: string, text: string][]; pad?: Pad }
  | { type: "pricing"; heading: string; intro: string; items: { price: string; name: string; text: string; min: number; max?: number }[]; pad?: Pad }
  | { type: "how"; heading: string; intro: string; steps: [name: string, text: string][]; words?: Record<string, string>; pad?: Pad }
  | { type: "checks"; heading: string; intro: string; items: [name: string, text: string][] };

export interface CountryPage {
  country: string;
  currency: string;
  title: string;
  description: string;
  image: string;
  tone: Tone;
  crumb: string;
  service: { name: string; description: string; audience: string };
  hero: CountryHero;
  services: {
    heading: string;
    intro: string;
    /** Two wide cards per row instead of three. */
    two?: boolean;
    pad?: Pad;
    items: { name: string; text: string; icon: string; colour: Colour; link?: [label: string, href: string] }[];
  };
  sections: Section[];
  faqPad?: Pad;
  faqs: [question: string, answer: string][];
  cta: { heading: string; text: string };
}
