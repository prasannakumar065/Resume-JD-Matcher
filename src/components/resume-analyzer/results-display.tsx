'use client';

import type { AnalyzeResumeJobMatchOutput } from '@/ai/flows/analyze-resume-job-match';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CircularProgress } from './circular-progress';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CheckCircle2, Copy, FileText, Lightbulb, ListChecks, Target, XCircle } from 'lucide-react';
import { getScoreColorClass } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type ResultsDisplayProps = {
  analysis: AnalyzeResumeJobMatchOutput;
};

const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, children, className }) => (
    <Card className={cn("bg-card/50 backdrop-blur-sm", className)} style={{ animationDelay: '300ms', animationFillMode: 'both' }}>
        <CardHeader>
            <CardTitle className="flex items-center text-2xl font-headline">
                {icon}
                {title}
            </CardTitle>
        </CardHeader>
        <CardContent>{children}</CardContent>
    </Card>
);


export function ResultsDisplay({ analysis }: ResultsDisplayProps) {
    const { toast } = useToast();

    const BreakdownScore = ({ title, score }: { title: string, score: number }) => (
        <div className="flex flex-col items-center gap-2 p-4 bg-card/50 rounded-lg">
            <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
            <p className={`font-code text-3xl font-bold ${getScoreColorClass(score)}`}>
                {score}
            </p>
        </div>
    );
    
    const getPriorityBadge = (priority: 'Critical' | 'Recommended' | 'Nice-to-have') => {
        switch (priority) {
            case 'Critical': return <Badge variant="destructive">Critical</Badge>;
            case 'Recommended': return <Badge className="bg-warning text-warning-foreground">Recommended</Badge>;
            case 'Nice-to-have': return <Badge className="bg-info text-info-foreground">Nice-to-have</Badge>;
            default: return <Badge variant="secondary">{priority}</Badge>;
        }
    };
    
    const copyReport = () => {
        const { overallScore, skillsScore, experienceScore, educationScore, keywordScore, matchedKeywords, missingKeywords, bonusKeywords, gapAnalysis, suggestions, resumeBullets, atsTips } = analysis;

        const report = `
## Resume Match Report

**Overall Match Score:** ${overallScore}%

### Score Breakdown
- **Skills Match:** ${skillsScore}%
- **Experience Relevance:** ${experienceScore}%
- **Education Fit:** ${educationScore}%
- **Keyword Coverage:** ${keywordScore}%

### Keyword Analysis
- **Matched Keywords:** ${matchedKeywords.join(', ') || 'None'}
- **Missing Keywords:** ${missingKeywords.join(', ') || 'None'}
- **Bonus Keywords:** ${bonusKeywords.join(', ') || 'None'}

### Gap Analysis
${gapAnalysis.map(gap => `- [${gap.priority}] ${gap.requirement}: ${gap.status}`).join('\n')}

### AI Recommendations
- **Top Suggestions:**\n${suggestions.map(s => `  - ${s}`).join('\n')}
- **Sample Resume Bullets:**\n${resumeBullets.map(b => `  - ${b}`).join('\n')}
- **ATS Optimization Tips:**\n${atsTips.map(t => `  - ${t}`).join('\n')}
        `;
        navigator.clipboard.writeText(report.trim());
        toast({ title: 'Report Copied!', description: 'The analysis has been copied to your clipboard.' });
    }

  return (
    <div className="space-y-8 animate-fade-in">
        <div className="relative">
            <Button onClick={copyReport} variant="outline" size="sm" className="absolute top-4 right-4">
                <Copy className="mr-2 h-4 w-4" />
                Copy Report
            </Button>
            <Section title="Match Score" icon={<Target className="mr-3 h-7 w-7 text-primary" />} className="animate-fade-in">
                 <div className="flex flex-col md:flex-row items-center justify-around gap-8">
                    <div className="flex flex-col items-center gap-2">
                         <h2 className="text-2xl font-bold font-headline text-center">Overall Score</h2>
                         <CircularProgress value={analysis.overallScore} size={200} strokeWidth={16} />
                    </div>
                    <div className="w-full md:w-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <BreakdownScore title="Skills" score={analysis.skillsScore} />
                        <BreakdownScore title="Experience" score={analysis.experienceScore} />
                        <BreakdownScore title="Education" score={analysis.educationScore} />
                        <BreakdownScore title="Keywords" score={analysis.keywordScore} />
                    </div>
                </div>
            </Section>
        </div>

        <Section title="Keyword Analysis" icon={<FileText className="mr-3 h-7 w-7 text-primary" />} className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="space-y-6">
                <div>
                    <h3 className="flex items-center text-lg font-semibold mb-2 text-success"><CheckCircle2 className="mr-2 h-5 w-5" />Matched Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                        {analysis.matchedKeywords.length > 0 ? analysis.matchedKeywords.map((kw, i) => <Badge key={i} className="bg-success/20 text-success-foreground border-success/50">{kw}</Badge>) : <p className="text-sm text-muted-foreground">No matching keywords found.</p>}
                    </div>
                </div>
                <div>
                    <h3 className="flex items-center text-lg font-semibold mb-2 text-destructive"><XCircle className="mr-2 h-5 w-5" />Missing Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                        {analysis.missingKeywords.length > 0 ? analysis.missingKeywords.map((kw, i) => <Badge key={i} variant="destructive">{kw}</Badge>) : <p className="text-sm text-muted-foreground">Great job! No critical keywords are missing.</p>}
                    </div>
                </div>
                <div>
                    <h3 className="flex items-center text-lg font-semibold mb-2 text-info"><Lightbulb className="mr-2 h-5 w-5" />Bonus Keywords</h3>
                    <div className="flex flex-wrap gap-2">
                        {analysis.bonusKeywords.length > 0 ? analysis.bonusKeywords.map((kw, i) => <Badge key={i} className="bg-info/20 text-info-foreground border-info/50">{kw}</Badge>) : <p className="text-sm text-muted-foreground">No bonus keywords identified.</p>}
                    </div>
                </div>
            </div>
        </Section>
        
        <Section title="Gap Analysis" icon={<ListChecks className="mr-3 h-7 w-7 text-primary" />} className="animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-1/2">JD Requirement</TableHead>
                            <TableHead>Resume Status</TableHead>
                            <TableHead className="text-right">Priority</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {analysis.gapAnalysis.map((gap, i) => (
                            <TableRow key={i}>
                                <TableCell className="font-medium">{gap.requirement}</TableCell>
                                <TableCell className="text-muted-foreground">{gap.status}</TableCell>
                                <TableCell className="text-right">{getPriorityBadge(gap.priority)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </Section>

        <Section title="AI Recommendations" icon={<Lightbulb className="mr-3 h-7 w-7 text-primary" />} className="animate-fade-in" style={{ animationDelay: '300ms' }}>
            <Accordion type="single" collapsible className="w-full" defaultValue="item-1">
                <AccordionItem value="item-1">
                    <AccordionTrigger className="text-lg">Top Suggestions</AccordionTrigger>
                    <AccordionContent>
                        <ul className="list-disc pl-5 space-y-2 font-code text-muted-foreground">
                            {analysis.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                    <AccordionTrigger className="text-lg">Sample Resume Bullets</AccordionTrigger>
                    <AccordionContent>
                        <ul className="list-disc pl-5 space-y-2 font-code text-muted-foreground">
                            {analysis.resumeBullets.map((b, i) => <li key={i}>{b}</li>)}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                    <AccordionTrigger className="text-lg">ATS Optimization Tips</AccordionTrigger>
                    <AccordionContent>
                        <ul className="list-disc pl-5 space-y-2 font-code text-muted-foreground">
                            {analysis.atsTips.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </Section>
    </div>
  );
}
