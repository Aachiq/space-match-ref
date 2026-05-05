import { client } from "../config";
import { CONTENT_TYPE_QUERY } from "../query/contentType.query";
import { ContentTypeSanity } from "../types";


export async function getAllContentTypesService(contentType: string): Promise<ContentTypeSanity> {
  return client.fetch<ContentTypeSanity>(CONTENT_TYPE_QUERY, { contentType });
}