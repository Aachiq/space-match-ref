import { RobotMetaTagType } from "@/utils/seo";

export interface SanityImage {
  url: string;
  alt?: string;
}

export interface CategorySanity {
  name: string;
  slug: string;
}

export interface AuthorSanity {
  name: string;
  role?: string;
}

export interface SeoSanity {
  title: string;
  description: string;
  keywords: string;
  RebotMetaTag: RobotMetaTagType;
  openGraphTitle: string;
  openGraphDescription: string;
  openGraphImage: {
    alt: string;
    url: string;
  };
}

export interface PostSanity {
  _id: string;
  slug: string;
  contentType: string;
  title: string;
  coloredTitle: string;
  excerpt: string;
  markdown: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  eyebrow: string;
  image: SanityImage;
  category: CategorySanity;
  author: AuthorSanity;
  seo?: SeoSanity;
}

export interface PostCardSanity {
  _id: string;
  slug: string;
  contentType: string;
  title: string;
  coloredTitle: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  eyebrow: string;
  image: SanityImage;
  category: CategorySanity;
  author: AuthorSanity;
}

export type PostsListSanity = PostCardSanity;

export interface ContentTypeSanity {
    _id: string;
    slug: string;
    hero: {
      editorial: string;
      title: string;
      coloredTitle: string;
      description: string;
      actionText: string;
      coverImage: string;
    }
}
