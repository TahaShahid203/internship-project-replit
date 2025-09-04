import { useState } from "react";
import FileUpload from "@/components/file-upload";
import PromptSection from "@/components/prompt-section";
import ProcessingStatus from "@/components/processing-status";
import ResultsSection from "@/components/results-section";
import { Card } from "@/components/ui/card";
import { FileText, Edit, Highlighter, Shield } from "lucide-react";

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'upload' | 'processing' | 'completed'>('upload');

  const handleFileUpload = (file: File) => {
    setUploadedFile(file);
  };

  const handleProcessingStart = (newJobId: string) => {
    setJobId(newJobId);
    setCurrentView('processing');
  };

  const handleProcessingComplete = () => {
    setCurrentView('completed');
  };

  const handleStartOver = () => {
    setUploadedFile(null);
    setJobId(null);
    setCurrentView('upload');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary text-primary-foreground rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground">AI PDF Editor</h1>
                <p className="text-sm text-muted-foreground">Intelligent Document Processing</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-muted-foreground hover:text-foreground transition-colors" data-testid="button-help">
                <i className="fas fa-question-circle"></i>
              </button>
              <button className="text-muted-foreground hover:text-foreground transition-colors" data-testid="button-settings">
                <i className="fas fa-cog"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Intro Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold text-foreground mb-4">Transform Your PDFs with AI</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Upload your PDF document and use natural language to make intelligent edits. 
            Replace text, modify headings, highlight content, and more—all while preserving your document's formatting.
          </p>
        </div>

        {/* Main Content */}
        {currentView === 'upload' && (
          <>
            <FileUpload onFileUpload={handleFileUpload} uploadedFile={uploadedFile} />
            {uploadedFile && (
              <PromptSection 
                file={uploadedFile} 
                onProcessingStart={handleProcessingStart}
              />
            )}
          </>
        )}

        {currentView === 'processing' && jobId && (
          <ProcessingStatus 
            jobId={jobId} 
            onComplete={handleProcessingComplete}
          />
        )}

        {currentView === 'completed' && jobId && (
          <ResultsSection 
            jobId={jobId}
            onStartOver={handleStartOver}
          />
        )}

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 mt-16">
          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <Edit className="h-6 w-6" />
            </div>
            <h4 className="font-medium text-foreground mb-2">Smart Text Replacement</h4>
            <p className="text-sm text-muted-foreground">Replace specific sentences, paragraphs, or sections with AI-generated alternatives that maintain context and flow.</p>
          </Card>
          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-accent/10 text-accent rounded-lg flex items-center justify-center mx-auto mb-4">
              <Highlighter className="h-6 w-6" />
            </div>
            <h4 className="font-medium text-foreground mb-2">Intelligent Highlighting</h4>
            <p className="text-sm text-muted-foreground">Automatically highlight important concepts, findings, or specific terms throughout your document.</p>
          </Card>
          <Card className="p-6 text-center">
            <div className="w-12 h-12 bg-secondary/10 text-secondary rounded-lg flex items-center justify-center mx-auto mb-4">
              <Shield className="h-6 w-6" />
            </div>
            <h4 className="font-medium text-foreground mb-2">AI Detection Protection</h4>
            <p className="text-sm text-muted-foreground">Built-in humanization ensures your edited content maintains a natural, human-written feel.</p>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-center md:text-left mb-4 md:mb-0">
              <p className="text-muted-foreground text-sm">
                © 2024 AI PDF Editor. Built with React, Flask, and Gemini AI.
              </p>
            </div>
            <div className="flex space-x-6">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Privacy Policy</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">Terms of Service</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors text-sm">API Documentation</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
