'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, FileUp } from 'lucide-react';
import * as pdfjs from 'pdfjs-dist';

// Set worker source
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfUploadFormProps {
  onTextExtracted: (text: string) => void;
  onProcessing: (processing: boolean) => void;
}

export function PdfUploadForm({ onTextExtracted, onProcessing }: PdfUploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      setFile(null);
      toast({
        title: 'Invalid File',
        description: 'Please select a valid PDF file.',
        variant: 'destructive',
      });
    }
  };

  const handleParse = async () => {
    if (!file) {
      toast({
        title: 'No File Selected',
        description: 'Please select a PDF file to parse.',
        variant: 'destructive',
      });
      return;
    }

    setIsParsing(true);
    onProcessing(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument(arrayBuffer).promise;
      const numPages = pdf.numPages;
      let fullText = '';

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => ('str' in item ? item.str : '')).join(' ');
        fullText += pageText + '\n';
      }
      
      onTextExtracted(fullText);
      toast({
        title: 'Success',
        description: 'Resume content extracted from PDF.',
      });
    } catch (error) {
      console.error('Error parsing PDF:', error);
      toast({
        title: 'Parsing Failed',
        description: 'Could not extract text from the PDF. Please try pasting the text manually.',
        variant: 'destructive',
      });
       onTextExtracted('');
    } finally {
      setIsParsing(false);
      onProcessing(false);
    }
  };
  
  const handleInputClick = (event: React.MouseEvent<HTMLInputElement>) => {
    // This allows selecting the same file again
    (event.target as HTMLInputElement).value = '';
  };

  return (
    <div className="space-y-4 p-4 flex flex-col items-center justify-center h-full text-center">
        <FileUp className="h-12 w-12 text-muted-foreground" />
      <h3 className="text-lg font-medium">Upload Your Resume PDF</h3>
      <p className="text-sm text-muted-foreground">
        Your resume will be parsed and its text content will be automatically pasted into the resume field.
      </p>
      <Input
        id="pdf-upload"
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        onClick={handleInputClick}
        disabled={isParsing}
        className="w-full max-w-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
      />
      {file && <p className="text-sm text-muted-foreground">Selected: {file.name}</p>}
      <Button onClick={handleParse} disabled={!file || isParsing}>
        {isParsing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Parsing...
          </>
        ) : (
          'Parse PDF'
        )}
      </Button>
    </div>
  );
}
