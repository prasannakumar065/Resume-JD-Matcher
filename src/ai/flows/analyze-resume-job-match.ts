'use server';
/**
 * @fileOverview A Genkit flow for analyzing a resume against a job description.
 *
 * - analyzeResumeJobMatch - A function that handles the resume-job description matching process.
 * - AnalyzeResumeJobMatchInput - The input type for the analyzeResumeJobMatch function.
 * - AnalyzeResumeJobMatchOutput - The return type for the analyzeResumeJobMatch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeResumeJobMatchInputSchema = z.object({
  resumeText: z.string().describe('The full text of the job seeker\'s resume.'),
  jobDescriptionText: z.string().describe('The full text of the job description.'),
});
export type AnalyzeResumeJobMatchInput = z.infer<typeof AnalyzeResumeJobMatchInputSchema>;

const GapAnalysisItemSchema = z.object({
  requirement: z.string().describe('The requirement from the job description.'),
  status: z.string().describe('How the resume addresses the requirement (e.g., "Covered", "Partially Covered", "Missing").'),
  priority: z.enum(['Critical', 'Recommended', 'Nice-to-have']).describe('The priority level of the requirement.'),
});

const AnalyzeResumeJobMatchOutputSchema = z.object({
  overallScore: z.number().int().min(0).max(100).describe('An overall match score between the resume and job description (0-100).'),
  skillsScore: z.number().int().min(0).max(100).describe('Match score for skills (0-100).'),
  experienceScore: z.number().int().min(0).max(100).describe('Match score for experience (0-100).'),
  educationScore: z.number().int().min(0).max(100).describe('Match score for education (0-100).'),
  keywordScore: z.number().int().min(0).max(100).describe('Match score for keyword coverage (0-100).'),
  matchedKeywords: z.array(z.string()).describe('Keywords found in both the resume and job description.'),
  missingKeywords: z.array(z.string()).describe('Important keywords from the job description that are missing from the resume.'),
  bonusKeywords: z.array(z.string()).describe('Skills or keywords present in the resume but not explicitly required by the job description.'),
  gapAnalysis: z.array(GapAnalysisItemSchema).describe('A structured list detailing gaps between JD requirements and resume content.'),
  suggestions: z.array(z.string()).describe('Top 5 specific, tailored resume improvement suggestions.'),
  resumeBullets: z.array(z.string()).describe('Sample bullet points the user could add to their resume.'),
  atsTips: z.array(z.string()).describe('Tips for optimizing the resume for Applicant Tracking Systems.'),
});
export type AnalyzeResumeJobMatchOutput = z.infer<typeof AnalyzeResumeJobMatchOutputSchema>;

export async function analyzeResumeJobMatch(input: AnalyzeResumeJobMatchInput): Promise<AnalyzeResumeJobMatchOutput> {
  return analyzeResumeJobMatchFlow(input);
}

const resumeJdMatcherPrompt = ai.definePrompt({
  name: 'resumeJdMatcherPrompt',
  input: { schema: AnalyzeResumeJobMatchInputSchema },
  output: { schema: AnalyzeResumeJobMatchOutputSchema },
  system: `You are an expert ATS (Applicant Tracking System) analyst and career coach.
Analyze the provided resume and job description and return ONLY a valid JSON object with the specified schema.`,
  prompt: `Resume:
{{{resumeText}}}

Job Description:
{{{jobDescriptionText}}}`,
});

const analyzeResumeJobMatchFlow = ai.defineFlow(
  {
    name: 'analyzeResumeJobMatchFlow',
    inputSchema: AnalyzeResumeJobMatchInputSchema,
    outputSchema: AnalyzeResumeJobMatchOutputSchema,
  },
  async (input) => {
    const { output } = await resumeJdMatcherPrompt(input);
    return output!;
  }
);
