import { config } from 'dotenv';
config();

import '@/ai/flows/generate-resume-recommendations.ts';
import '@/ai/flows/identify-keywords.ts';
import '@/ai/flows/get-resume-gap-analysis.ts';
import '@/ai/flows/analyze-resume-job-match.ts';