import { MetadataRoute } from 'next';
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';

/**
 * Dynamically generates the sitemap.xml for the application.
 * It fetches all products and blog posts from Firestore to ensure full search engine visibility.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://lawsenkentehub.com';

  // Initialize Firebase locally for the sitemap generation process
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  const db = getFirestore(app);

  let productEntries: MetadataRoute.Sitemap = [];
  let blogEntries: MetadataRoute.Sitemap = [];

  try {
    // Fetch all published products for the sitemap
    const productsSnapshot = await getDocs(collection(db, 'products'));
    productEntries = productsSnapshot.docs.map((doc) => ({
      url: `${baseUrl}/products/${doc.id}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

    // Fetch all blog posts for the sitemap
    const blogSnapshot = await getDocs(collection(db, 'blog'));
    blogEntries = blogSnapshot.docs.map((doc) => ({
      url: `${baseUrl}/blog/${doc.id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error("Error generating sitemap entries:", error);
  }

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/designs`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...productEntries,
    ...blogEntries,
  ];
}
