export interface StatCard {
  value: string;
  label: string;
  source: string;
}

export interface TakeawaySection {
  label: string;
  items: string[];
}

export interface Piece {
  icon: string;
  name: string;
  text: string;
  anchor?: boolean;
}

export interface Material {
  name: string;
  desc: string;
  rating: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CtaButton {
  text: string;
  href: string;
  secondary?: boolean;
}

export type ContentBlock =
  | { type: "paragraph"; html: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "stats"; label: string; cards: StatCard[]; narrative: string }
  | { type: "takeaways"; sections: TakeawaySection[] }
  | { type: "verdict"; label: string; html: string }
  | { type: "image"; src: string; alt: string; caption: string }
  | { type: "inlineCta"; text: string; linkText: string; linkHref: string }
  | { type: "piecesGrid"; pieces: Piece[] }
  | { type: "materialGrid"; materials: Material[] }
  | { type: "stylePills"; pills: string[] }
  | { type: "checklist"; items: string[] }
  | {
      type: "ctaBlock";
      headline: string;
      subtext: string;
      buttons: CtaButton[];
    }
  | { type: "faq"; items: FaqItem[] };

export interface Blog {
  slug: string;
  contentType: string;
  title: string;
  heroTitle: string;
  coloredTitle: string;
  excerpt: string;
  seoTitle: string;
  seoDescription: string;
  seoOpImage: string;
  category: string;
  coverImage: string;
  heroImage?: string;
  author: {
    name: string;
    role?: string;
  };
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  eyebrow: string;
  content: ContentBlock[];
  relatedSlugs: string[];
  formattedDate: string;
  formattedUpdatedAt: string;
}
