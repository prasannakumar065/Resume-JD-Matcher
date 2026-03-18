'use server';
/**
 * @fileOverview A Genkit flow for analyzing the match between a resume and a job description.
 *
 * - identifyKeywords - A function that orchestrates the matching process.
 * - IdentifyKeywordsInput - The input type for the identifyKeywords function.
 * - IdentifyKeywordsOutput - The return type for the identifyKeywords function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const IdentifyKeywordsInputSchema = z.object({
  resumeText: z.string().describe('The full text content of the resume.'),
  jobDescriptionText:
    z.string().describe('The full text content of the job description.'),
});
export type IdentifyKeywordsInput = z.infer<typeof IdentifyKeywordsInputSchema>;

const IdentifyKeywordsOutputSchema = z.object({
  overallScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Overall match score between resume and job description (0-100).'),
  skillsScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score for skills match (0-100).'),
  experienceScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score for experience relevance (0-100).'),
  educationScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score for education fit (0-100).'),
  keywordScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score for keyword coverage (0-100).'),
  matchedKeywords: z
    .array(z.string())
    .describe('Keywords found in both the resume and job description.'),
  missingKeywords: z
    .array(z.string())
    .describe('Important job description keywords absent from the resume.'),
  bonusKeywords: z
    .array(z.string())
    .describe('Extra skills/keywords in the resume not explicitly required by the JD.'),
  gapAnalysis: z
    .array(
      z.object({
        requirement: z
          .string()
          .describe('A specific requirement from the job description.'),
        status: z
          .string()
          .describe('How the resume addresses this requirement.'),
        priority: z
          .enum(['Critical', 'Recommended', 'Nice-to-have'])
          .describe('Priority level of the requirement.'),
      })
    )
    .describe('Structured list comparing JD requirements vs. resume demonstration.'),
  suggestions: z
    .array(z.string())
    .describe('Top resume improvement suggestions.'),
  resumeBullets: z
    .array(z.string())
    .describe('Sample bullet points the user could add to their resume.'),
  atsTips:
    z.array(z.string()).describe('ATS (Applicant Tracking System) optimization tips.'),
});
export type IdentifyKeywordsOutput = z.infer<typeof IdentifyKeywordsOutputSchema>;

export async function identifyKeywords(
  input: IdentifyKeywordsInput
): Promise<IdentifyKeywordsOutput> {
  return identifyKeywordsFlow(input);
}

const identifyKeywordsPrompt = ai.definePrompt({
  name: 'identifyKeywordsPrompt',
  input: { schema: IdentifyKeywordsInputSchema },
  output: { schema: IdentifyKeywordsOutputSchema },
  system:
    'You are an expert ATS (Applicant Tracking System) analyst and career coach. Your task is to analyze a resume and a job description to provide a comprehensive match analysis. Your response MUST be a valid JSON object adhering to the provided schema.',
  prompt: `
Here is the resume:
---
{{{resumeText}}}
---

Here is the job description:
---
{{{jobDescriptionText}}}
---

Please provide the detailed analysis, including scores, keyword alignment, gap analysis, and actionable recommendations. Output ONLY a valid JSON object.
`,
});

const identifyKeywordsFlow = ai.defineFlow(
  {
    name: 'identifyKeywordsFlow',
    inputSchema: IdentifyKeywordsInputSchema,
    outputSchema: IdentifyKeywordsOutputSchema,
  },
  async (input) => {
    const { output } = await identifyKeywordsPrompt(input);
    if (!output) {
      throw new Error('No output received from the AI model.');
    }
    return output;
  }
);
