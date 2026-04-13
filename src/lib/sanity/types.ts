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
}

export interface PostSanity {
  _id: string;
  slug: string;
  title: string;
  coloredTitle: string;
  excerpt: string;
  markdown: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  eyebrow: string;
  leadText: string;
  image: SanityImage;
  category: CategorySanity;
  author: AuthorSanity;
  seo?: SeoSanity;
}

export type PostsListSanity = PostSanity;
