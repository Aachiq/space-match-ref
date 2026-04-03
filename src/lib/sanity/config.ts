import { createClient } from "next-sanity";

const sanityApiVersion = "2026-04-03";

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: sanityApiVersion,
  useCdn: false,
});