const POST_CARD_PROJECTION = `
  _id,
  "slug": slug.current,
  "contentType": contentType->slug.current,
  title,
  coloredTitle,
  excerpt,
  publishedAt,
  updatedAt,
  readTime,
  eyebrow,
  "image": {
    "url": image.imageFile.asset->url,
    "alt": image.alt
  },
  "category": category->{
    name,
    "slug": slug.current
  },
  "author": author->{
    name,
    role
  }
`;

const POST_PROJECTION = `
  ${POST_CARD_PROJECTION},
  "seo": seo{
    title,
    description,
    keywords,
    RebotMetaTag,
    openGraphTitle,
    openGraphDescription,
    openGraphImage
  },
  markdown
`;

export const DRAFT_FILTER = `!(_id in path("drafts.**"))`;

export const POSTS_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER} && contentType->slug.current == $contentType] | order(updatedAt desc) {
    ${POST_CARD_PROJECTION}
  }
`;

export const POSTS_PAGINATED_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER} && contentType->slug.current == $contentType] | order(updatedAt desc) [$offset...$end] {
    ${POST_CARD_PROJECTION}
  }
`;

export const POSTS_BY_CATEGORY_PAGINATED_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER} && category->slug.current == $categorySlug && contentType->slug.current == $contentType] | order(updatedAt desc) [$offset...$end] {
    ${POST_CARD_PROJECTION}
  }
`;

export const POSTS_COUNT_QUERY = `
  count(*[_type == "post" && isDraft != true && ${DRAFT_FILTER} && contentType->slug.current == $contentType])
`;

export const POSTS_BY_CATEGORY_COUNT_QUERY = `
  count(*[_type == "post" && isDraft != true && ${DRAFT_FILTER} && category->slug.current == $categorySlug && contentType->slug.current == $contentType])
`;

export const POST_BY_SLUG_QUERY = `
  *[_type == "post" && ${DRAFT_FILTER} && slug.current == $slug && contentType->slug.current == $contentType][0] {
    ${POST_PROJECTION}
  }
`;

export const POSTS_BY_CATEGORY_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER} && category->slug.current == $categorySlug && contentType->slug.current == $contentType] | order(updatedAt desc) {
    ${POST_CARD_PROJECTION}
  }
`;

export const RELATED_POSTS_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER} && category->slug.current == $categorySlug && slug.current != $slug && contentType->slug.current == $contentType] | order(updatedAt desc) [0...$limit] {
    ${POST_CARD_PROJECTION}
  }
`;

export const ALL_CATEGORIES_QUERY = `
  *[_type == "category"] {
    name,
    "slug": slug.current
  }
`;

export const ALL_POST_SLUGS_QUERY = `
  *[_type == "post" && ${DRAFT_FILTER}] {
    "slug": slug.current
  }
`;

export const POSTS_SLUGS_BY_CONTENT_TYPE_QUERY = `
  *[_type == "post" && ${DRAFT_FILTER} && contentType->slug.current == $contentType] | order(updatedAt desc) [0...50] {
    "slug": slug.current
  }
`;

export const ALL_POSTS_FOR_SITEMAP_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER}] | order(updatedAt desc) {
    "slug": slug.current,
    updatedAt,
    "contentType": contentType->slug.current
  }
`;

export const LATEST_POSTS_QUERY = `
  *[_type == "post" && isDraft != true && ${DRAFT_FILTER} && contentType->slug.current == $contentType]
  | order(publishedAt desc)
  [0...6] {
    ${POST_CARD_PROJECTION}
  }
`;
