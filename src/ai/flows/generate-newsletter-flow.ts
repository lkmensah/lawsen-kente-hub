'use server';
/**
 * @fileOverview A GenAI flow to generate culturally-rich newsletters.
 *
 * - generateNewsletter - A function that crafts a newsletter based on a blog or product.
 * - NewsletterInput - Input schema containing post/product details.
 * - NewsletterOutput - Output schema with subject and body.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const NewsletterInputSchema = z.object({
  type: z.enum(['blog', 'product']),
  title: z.string(),
  summary: z.string(),
  authorOrWeaver: z.string().optional(),
  price: z.number().optional(),
  url: z.string(),
  isBlog: z.boolean().optional(),
});
export type NewsletterInput = z.infer<typeof NewsletterInputSchema>;

const NewsletterOutputSchema = z.object({
  subject: z.string().describe('A catchy, culturally resonant email subject line.'),
  body: z.string().describe('A professional HTML-formatted email body that tells a story and includes a call to action.'),
});
export type NewsletterOutput = z.infer<typeof NewsletterOutputSchema>;

export async function generateNewsletter(input: NewsletterInput): Promise<NewsletterOutput> {
  return generateNewsletterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNewsletterPrompt',
  input: { schema: NewsletterInputSchema },
  output: { schema: NewsletterOutputSchema },
  prompt: `You are the Lead Cultural Storyteller for Lawsen Kente Hub, a premium brand celebrating authentic Ghanaian heritage.
  
Your task is to write a newsletter update for our community. The tone should be elegant, respectful of tradition, and luxurious.

{{#if isBlog}}
We are sharing a new cultural story: "{{{title}}}".
Summary: {{{summary}}}
Author: {{{authorOrWeaver}}}
Read it here: {{{url}}}

Focus on the wisdom and heritage being shared. Invite the reader to immerse themselves in the history of the threads.
{{else}}
We are unveiling a new masterpiece: "{{{title}}}".
Description: {{{summary}}}
Master Weaver: {{{authorOrWeaver}}}
Price: $ {{{price}}}
View Masterpiece: {{{url}}}

Focus on the craftsmanship, the royalty of the pattern, and the exclusivity of this hand-loomed piece.
{{/if}}

Output a subject line and a beautifully written HTML body. Use <p>, <h3>, and <a> tags for formatting.`,
});

const generateNewsletterFlow = ai.defineFlow(
  {
    name: 'generateNewsletterFlow',
    inputSchema: NewsletterInputSchema,
    outputSchema: NewsletterOutputSchema,
  },
  async (input) => {
    const { output } = await prompt({
      ...input,
      isBlog: input.type === 'blog',
    });
    return output!;
  }
);
