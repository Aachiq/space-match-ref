import { DRAFT_FILTER } from "./post.query";

const CONTENT_TYPE_PROJECTION = `
  _id,
  name,
  "slug": slug.current,
  "hero": hero{
    editorial,
    title,
    coloredTitle,
    description,
    "coverImage": coverImage.asset->url,
    actionText
  }
`;

export const CONTENT_TYPE_QUERY = `
  *[_type == "contentType" && ${DRAFT_FILTER}]{
    ${CONTENT_TYPE_PROJECTION}
  }
`;