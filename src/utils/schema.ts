import { WEBSITE_URL } from "./constants";

// Base schema types
interface BaseSchema {
  '@context': string;
  '@type': string;
}

interface OrganizationSchema extends BaseSchema {
  '@type': 'Organization';
  name: string;
  url: string;
  logo: {
    '@type': 'ImageObject';
    url: string;
  };
  description: string;
  contactPoint: {
    '@type': 'ContactPoint';
    telephone: string;
    contactType: string;
    email: string;
  };
  sameAs: string[];
  address: {
    '@type': 'PostalAddress';
    addressCountry: string;
    addressRegion: string;
    addressLocality: string;
  };
}

interface WebsiteSchema extends BaseSchema {
  '@type': 'WebSite';
  name: string;
  url: string;
  description: string;
  potentialAction: {
    '@type': 'SearchAction';
    target: {
      '@type': 'EntryPoint';
      urlTemplate: string;
    };
    'query-input': string;
  };
  publisher: {
    '@type': 'Organization';
    name: string;
    logo: {
      '@type': 'ImageObject';
      url: string;
    };
  };
}

export type SchemaType = OrganizationSchema | WebsiteSchema;

// Schema generators
export const generateOrganizationSchema = (): OrganizationSchema => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Spacematch',
  url: WEBSITE_URL || 'https://www.spacematch.ae/',
  logo: {
    '@type': 'ImageObject',
    url: `${WEBSITE_URL}/images/logo-transparent.png`,
  },
  description: 'Discover Spacematch, your premier destination for luxury furniture and home decor. Explore our curated collections, seasonal selections, and exclusive virtual showrooms to transform your living spaces with elegance and style.',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+971 50 671 6344',
    contactType: 'customer service',
    email: 'contact@spacematch.ae',
  },
  sameAs: [
    'https://www.linkedin.com/company/spacematch',
    'https://twitter.com/spacematch',
    'https://www.facebook.com/spacematch',
  ],
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'AE',
    addressRegion: 'Dubai',
    addressLocality: 'Dubai',
  },
});

export const generateWebsiteSchema = (): WebsiteSchema => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Spacematch - Discover the Art of Refined Living',
  url: WEBSITE_URL || 'https://www.spacematch.ae/',
  description: 'Discover Spacematch, your premier destination for luxury furniture and home decor. Explore our curated collections, seasonal selections, and exclusive virtual showrooms to transform your living spaces with elegance and style.',
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${WEBSITE_URL}/category/all?search={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
  publisher: {
    '@type': 'Organization',
    name: 'Spacematch',
    logo: {
      '@type': 'ImageObject',
      url: `${WEBSITE_URL}/marahb-icon.jpeg`,
    },
  },
});

