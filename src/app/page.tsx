'use client';

import { useState } from 'react';
import { Bot, FileText, Loader2, Sparkles, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { analyzeResumeJobMatch, type AnalyzeResumeJobMatchOutput } from '@/ai/flows/analyze-resume-job-match';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { ResultsSkeleton } from '@/components/resume-analyzer/results-skeleton';
import { ResultsDisplay } from '@/components/resume-analyzer/results-display';
import { Logo } from '@/components/logo';
import { PdfUploadForm } from '@/components/resume-analyzer/pdf-upload-form';

export default function Home() {
  const [resumeText, setResumeText] = useState('');
  const [jobDescriptionText, setJobDescriptionText] = useState('');
  const [analysis, setAnalysis] = useState<AnalyzeResumeJobMatchOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('paste-resume');
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (!resumeText.trim() || !jobDescriptionText.trim()) {
      toast({
        title: 'Missing Information',
        description: 'Please provide both a resume and a job description.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const result = await analyzeResumeJobMatch({ resumeText, jobDescriptionText });
      setAnalysis(result);
    } catch (e) {
      console.error(e);
      setError('An error occurred during analysis. Please try again.');
      toast({
        title: 'Analysis Failed',
        description: 'An unexpected error occurred. Please check the console and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    handleAnalyze();
  };

  const handlePdfTextExtracted = (text: string) => {
    setResumeText(text);
    setActiveTab('paste-resume');
  };
  
  const canAnalyze = !isLoading && !isParsingFile && resumeText.trim().length > 0 && jobDescriptionText.trim().length > 0;

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex justify-between items-center">
          <Logo />
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">
              Unlock Your Next Career Move
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
              Our AI analyzes your resume against a job description to give you a competitive edge. Get insights, identify gaps, and tailor your application for success.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="paste-resume" disabled={isParsingFile}><FileText className="mr-2 h-4 w-4" />Paste Resume</TabsTrigger>
                <TabsTrigger value="upload-resume" disabled={isParsingFile}><UploadCloud className="mr-2 h-4 w-4" />Upload File</TabsTrigger>
              </TabsList>
              <TabsContent value="paste-resume">
                <Card>
                  <CardContent className="p-1">
                     <Textarea
                        id="resume"
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste the full text of your resume here, or upload a file."
                        className="h-72 w-full text-sm font-code bg-input border-0 focus-visible:ring-primary"
                        disabled={isLoading || isParsingFile}
                      />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="upload-resume">
                <Card>
                  <CardContent className="h-[304px] p-1">
                    <PdfUploadForm
                      onTextExtracted={handlePdfTextExtracted}
                      onProcessing={setIsParsingFile}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            
            <div className="space-y-2">
              <Label htmlFor="job-description" className="text-lg font-medium flex items-center"><Bot className="mr-2 h-5 w-5" /> Job Description</Label>
              <Card>
                <CardContent className="p-1">
                  <Textarea
                    id="job-description"
                    value={jobDescriptionText}
                    onChange={(e) => setJobDescriptionText(e.target.value)}
                    placeholder="Paste the full text of the job description here..."
                    className="h-72 w-full text-sm font-code bg-input border-0 focus-visible:ring-primary"
                    disabled={isLoading || isParsingFile}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="text-center mb-12">
            <Button
              onClick={handleAnalyze}
              disabled={!canAnalyze}
              size="lg"
              className="w-full max-w-sm font-bold text-lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : isParsingFile ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing File...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Analyze Match
                </>
              )}
            </Button>
          </div>
          
          <div id="results-section">
            {isLoading && <ResultsSkeleton />}
            {error && (
              <div className="text-center py-12">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={handleRetry} variant="outline">Try Again</Button>
              </div>
            )}
            {analysis && <ResultsDisplay analysis={analysis} />}
          </div>

        </div>
      </main>
      <footer className="py-4 px-4 sm:px-6 lg:px-8 border-t border-border/40">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Resume Matcher. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
