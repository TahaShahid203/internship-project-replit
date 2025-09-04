import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Download, Plus, Eye, FileText, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PdfProcessingJob } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface ResultsSectionProps {
  jobId: string;
  onStartOver: () => void;
}

export default function ResultsSection({ jobId, onStartOver }: ResultsSectionProps) {
  const { toast } = useToast();

  const { data: job, isLoading } = useQuery<PdfProcessingJob>({
    queryKey: ["/api/pdf/job", jobId],
    enabled: !!jobId,
  });

  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/pdf/download/${jobId}`);
      
      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = job?.outputFileName || 'edited-document.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Download started",
        description: "Your edited PDF is downloading.",
      });
    } catch (error) {
      console.error("Download error:", error);
      toast({
        title: "Download failed",
        description: "Failed to download the edited PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading || !job) {
    return (
      <Card className="p-8 mb-8 shadow-sm">
        <div className="animate-pulse">
          <div className="h-6 bg-muted rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-muted rounded w-1/2"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-8 mb-8 shadow-sm" data-testid="results-section">
      <h3 className="text-xl font-medium text-foreground mb-6 flex items-center">
        <CheckCircle className="text-accent mr-3 h-6 w-6" />
        Document Processing Complete
      </h3>

      {/* Changes Summary */}
      {job.appliedChanges && job.appliedChanges.length > 0 && (
        <div className="bg-accent/10 border border-accent/20 rounded-md p-4 mb-6">
          <h4 className="font-medium text-foreground mb-3">Changes Applied:</h4>
          <ul className="space-y-2 text-sm">
            {job.appliedChanges.map((change, index) => (
              <li key={index} className="flex items-start space-x-2" data-testid={`change-${index}`}>
                <ChevronRight className="text-accent mt-1 h-3 w-3 flex-shrink-0" />
                <span className="text-foreground">{change}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Download Section */}
      <div className="flex items-center justify-between bg-muted rounded-md p-4 mb-6">
        <div className="flex items-center space-x-3">
          <FileText className="text-destructive h-8 w-8" />
          <div>
            <p className="font-medium text-foreground" data-testid="text-output-filename">
              {job.outputFileName || "edited-document.pdf"}
            </p>
            <p className="text-sm text-muted-foreground">Ready for download</p>
          </div>
        </div>
        <Button 
          onClick={handleDownload}
          className="bg-accent text-accent-foreground hover:bg-accent/90"
          data-testid="button-download"
        >
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </Button>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3">
        <Button 
          onClick={onStartOver}
          className="flex-1"
          data-testid="button-process-another"
        >
          <Plus className="mr-2 h-4 w-4" />
          Process Another Document
        </Button>
        <Button 
          variant="secondary"
          className="sm:w-auto"
          data-testid="button-preview"
        >
          <Eye className="mr-2 h-4 w-4" />
          Preview Changes
        </Button>
      </div>
    </Card>
  );
}
