'use client';

import { SchemaType } from '@/utils/schema';
import { useEffect } from 'react';

interface SchemaMarkupProps {
  schema: SchemaType | SchemaType[];
}

export default function SchemaMarkup({ schema }: SchemaMarkupProps) {
  useEffect(() => {
    // Clean up any existing schema scripts from this component
    const existingScripts = document.querySelectorAll('script[data-schema-markup="true"]');
    existingScripts.forEach(script => script.remove());

    // Add new schema script(s)
    const schemas = Array.isArray(schema) ? schema : [schema];
    
    schemas.forEach((schemaItem, index) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-schema-markup', 'true');
      script.setAttribute('data-schema-index', index.toString());
      script.textContent = JSON.stringify(schemaItem, null, 2);
      document.head.appendChild(script);
    });

    // Cleanup function
    return () => {
      const scriptsToRemove = document.querySelectorAll('script[data-schema-markup="true"]');
      scriptsToRemove.forEach(script => script.remove());
    };
  }, [schema]);

  return null; // This component doesn't render anything visible
}