import { client } from "../config";
import { CONTENT_TYPE_QUERY, CONTENT_TYPES_QUERY } from "../query/contentType.query";
import { ContentTypeSanity } from "../types";
import { SANITY_FETCH_OPTIONS } from "./post.service";


export async function getAllContentTypesService(contentType: string): Promise<ContentTypeSanity> {
  return client.fetch<ContentTypeSanity>(CONTENT_TYPE_QUERY, { contentType }, SANITY_FETCH_OPTIONS);
}

export async function getAllContentTypesListService(): Promise<ContentTypeSanity[]> {
  return client.fetch<ContentTypeSanity[]>(CONTENT_TYPES_QUERY, { }, SANITY_FETCH_OPTIONS);
}