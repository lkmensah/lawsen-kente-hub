
import { MetadataRoute } from 'next';

/**
 * Generates the robots.txt file for the application.
 * Defines crawling rules for search engines.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/upload', '/login', '/checkout'], // Protect sensitive management and checkout routes
    },
    sitemap: 'https://lawsenkentehub.com/sitemap.xml',
  };
}
