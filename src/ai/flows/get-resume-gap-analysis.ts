'use server';
/**
 * @fileOverview A Genkit flow for analyzing the gap between a resume and a job description.
 *
 * - getResumeGapAnalysis - A function that handles the resume and job description gap analysis process.
 * - GetResumeGapAnalysisInput - The input type for the getResumeGapAnalysis function.
 * - GetResumeGapAnalysisOutput - The return type for the getResumeGapAnalysis function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetResumeGapAnalysisInputSchema = z.object({
  resumeText: z.string().describe('The full text of the job seeker\'s resume.'),
  jobDescriptionText: z.string().describe('The full text of the job description.'),
});
export type GetResumeGapAnalysisInput = z.infer<typeof GetResumeGapAnalysisInputSchema>;

const GetResumeGapAnalysisOutputSchema = z.object({
  overallScore: z.number().int().min(0).max(100).describe('Overall match score between the resume and job description (0-100).'),
  skillsScore: z.number().int().min(0).max(100).describe('Match score based on skills (0-100).'),
  experienceScore: z.number().int().min(0).max(100).describe('Match score based on experience relevance (0-100).'),
  educationScore: z.number().int().min(0).max(100).describe('Match score based on education fit (0-100).'),
  keywordScore: z.number().int().min(0).max(100).describe('Match score based on keyword coverage (0-100).'),
  matchedKeywords: z.array(z.string()).describe('Keywords found in both the resume and job description.'),
  missingKeywords: z.array(z.string()).describe('Important keywords from the job description absent from the resume.'),
  bonusKeywords: z.array(z.string()).describe('Extra skills in the resume not explicitly required by the job description.'),
  gapAnalysis: z.array(
    z.object({
      requirement: z.string().describe('A specific requirement from the job description.'),
      status: z.string().describe('How the resume addresses this requirement (e.g., "Met", "Partially Met", "Not Met").'),
      priority: z.enum(['Critical', 'Recommended', 'Nice-to-have']).describe('The priority level of this requirement.')
    })
  ).describe('Structured list of discrepancies and their status.'),
  suggestions: z.array(z.string()).describe('Top 5 specific, tailored resume improvement suggestions.'),
  resumeBullets: z.array(z.string()).describe('Sample bullet points the user could add to their resume.'),
  atsTips: z.array(z.string()).describe('ATS optimization tips.'),
});
export type GetResumeGapAnalysisOutput = z.infer<typeof GetResumeGapAnalysisOutputSchema>;

const resumeGapAnalysisPrompt = ai.definePrompt({
  name: 'resumeGapAnalysisPrompt',
  input: { schema: GetResumeGapAnalysisInputSchema },
  output: { schema: GetResumeGapAnalysisOutputSchema },
  prompt: `You are an expert ATS (Applicant Tracking System) analyst and career coach.\nAnalyze the provided resume and job description and return ONLY a valid JSON object.\n\nResume:\n{{{resumeText}}}\n\nJob Description:\n{{{jobDescriptionText}}}`
});

const getResumeGapAnalysisFlow = ai.defineFlow(
  {
    name: 'getResumeGapAnalysisFlow',
    inputSchema: GetResumeGapAnalysisInputSchema,
    outputSchema: GetResumeGapAnalysisOutputSchema,
  },
  async (input) => {
    const { output } = await resumeGapAnalysisPrompt(input);
    if (!output) {
      throw new Error('AI model did not return an output.');
    }
    return output;
  }
);

export async function getResumeGapAnalysis(input: GetResumeGapAnalysisInput): Promise<GetResumeGapAnalysisOutput> {
  return getResumeGapAnalysisFlow(input);
}
