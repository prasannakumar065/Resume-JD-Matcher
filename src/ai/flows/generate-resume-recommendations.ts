'use server';
/**
 * @fileOverview A Genkit flow for generating resume improvement recommendations based on a resume and job description.
 *
 * - generateResumeRecommendations - A function that handles the resume and job description analysis process.
 * - ResumeJDInput - The input type for the generateResumeRecommendations function.
 * - ResumeJDOutput - The return type for the generateResumeRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResumeJDInputSchema = z.object({
  resumeText: z
    .string()
    .describe('The full text content of the applicant\'s resume.'),
  jobDescriptionText: z
    .string()
    .describe('The full text content of the job description.'),
});
export type ResumeJDInput = z.infer<typeof ResumeJDInputSchema>;

const ResumeJDOutputSchema = z.object({
  overallScore: z
    .number()
    .min(0)
    .max(100)
    .describe('An overall match score between 0 and 100.'),
  skillsScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Match score for skills between 0 and 100.'),
  experienceScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Match score for experience relevance between 0 and 100.'),
  educationScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Match score for education fit between 0 and 100.'),
  keywordScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Match score for keyword coverage between 0 and 100.'),
  matchedKeywords: z
    .array(z.string())
    .describe('Keywords found in both resume and job description.'),
  missingKeywords: z
    .array(z.string())
    .describe('Important job description keywords absent from the resume.'),
  bonusKeywords: z
    .array(z.string())
    .describe('Extra skills/keywords in the resume not explicitly required by the job description.'),
  gapAnalysis: z
    .array(
      z.object({
        requirement: z
          .string()
          .describe('A specific requirement from the job description.'),
        status: z
          .string()
          .describe('How the resume addresses (or fails to address) the requirement.'),
        priority: z
          .union([
            z.literal('Critical'),
            z.literal('Recommended'),
            z.literal('Nice-to-have'),
          ])
          .describe('The priority level of addressing this gap.'),
      })
    )
    .describe('Structured list of JD requirements vs. resume demonstration.'),
  suggestions: z
    .array(z.string())
    .describe('Top specific and tailored resume improvement suggestions.'),
  resumeBullets: z
    .array(z.string())
    .describe('Sample bullet points the user could add to their resume.'),
  atsTips: z
    .array(z.string())
    .describe('Tips for optimizing the resume for Applicant Tracking Systems.'),
});
export type ResumeJDOutput = z.infer<typeof ResumeJDOutputSchema>;

export async function generateResumeRecommendations(
  input: ResumeJDInput
): Promise<ResumeJDOutput> {
  return resumeJDMactherFlow(input);
}

const resumeJDMactherPrompt = ai.definePrompt({
  name: 'resumeJDMactherPrompt',
  input: {schema: ResumeJDInputSchema},
  output: {schema: ResumeJDOutputSchema},
  model: 'googleai/gemini-1.5-flash-latest', // Using Gemini as Claude is not directly supported by Genkit core
  system: `You are an expert ATS (Applicant Tracking System) analyst and career coach.
Analyze the provided resume and job description and return ONLY a valid JSON object with:
{
  "overallScore": number (0-100),
  "skillsScore": number,
  "experienceScore": number,
  "educationScore": number,
  "keywordScore": number,
  "matchedKeywords": string[],
  "missingKeywords": string[],
  "bonusKeywords": string[],
  "gapAnalysis": [{ "requirement": string, "status": string, "priority": "Critical"|"Recommended"|"Nice-to-have" }],
  "suggestions": string[],
  "resumeBullets": string[],
  "atsTips": string[]
}
`,
  prompt: `Resume: {{{resumeText}}}

Job Description: {{{jobDescriptionText}}}`,
});

const resumeJDMactherFlow = ai.defineFlow(
  {
    name: 'resumeJDMactherFlow',
    inputSchema: ResumeJDInputSchema,
    outputSchema: ResumeJDOutputSchema,
  },
  async input => {
    const {output} = await resumeJDMactherPrompt(input);
    if (!output) {
      throw new Error('Failed to get output from the resume matcher prompt.');
    }
    return output;
  }
);
