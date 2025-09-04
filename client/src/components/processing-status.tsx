import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { PdfProcessingJob } from "@shared/schema";

interface ProcessingStatusProps {
  jobId: string;
  onComplete: () => void;
}

const processingSteps = [
  "Analyzing PDF structure and content",
  "Processing with Gemini AI...",
  "Applying changes and humanizing text",
  "Generating edited PDF"
];

export default function ProcessingStatus({ jobId, onComplete }: ProcessingStatusProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const { data: job, isLoading } = useQuery<PdfProcessingJob>({
    queryKey: ["/api/pdf/job", jobId],
    refetchInterval: (query) => query.state.data?.status === 'processing' ? 2000 : false,
    enabled: !!jobId,
  });

  useEffect(() => {
    if (job?.status === 'completed') {
      setProgress(100);
      setCurrentStep(4);
      setTimeout(() => onComplete(), 1000);
    } else if (job?.status === 'processing') {
      // Simulate progress for better UX
      const timer = setInterval(() => {
        setProgress(prev => {
          const newProgress = Math.min(prev + Math.random() * 15, 85);
          setCurrentStep(Math.floor(newProgress / 25));
          return newProgress;
        });
      }, 1500);

      return () => clearInterval(timer);
    }
  }, [job?.status, onComplete]);

  if (isLoading) {
    return (
      <Card className="p-8 mb-8 shadow-sm">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Card>
    );
  }

  if (job?.status === 'failed') {
    return (
      <Card className="p-8 mb-8 shadow-sm">
        <h3 className="text-xl font-medium text-destructive mb-4">Processing Failed</h3>
        <p className="text-muted-foreground">{job.errorMessage || "An unknown error occurred"}</p>
      </Card>
    );
  }

  return (
    <Card className="p-8 mb-8 shadow-sm" data-testid="processing-status">
      <h3 className="text-xl font-medium text-foreground mb-6 flex items-center">
        <Loader2 className="animate-spin w-5 h-5 text-primary mr-3" />
        Processing Your Document
      </h3>
      
      <div className="space-y-4">
        {/* Progress Steps */}
        <div className="space-y-3">
          {processingSteps.map((step, index) => (
            <div key={index} className="flex items-center space-x-3" data-testid={`step-${index}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm ${
                index < currentStep 
                  ? 'bg-accent text-accent-foreground'
                  : index === currentStep 
                    ? 'border-2 border-primary animate-pulse'
                    : 'border-2 border-border'
              }`}>
                {index < currentStep ? (
                  <CheckCircle className="h-4 w-4" />
                ) : index === currentStep ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
              </div>
              <span className={`${
                index <= currentStep ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {step}
              </span>
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <Progress value={progress} className="w-full" data-testid="progress-bar" />
          <p className="text-sm text-muted-foreground text-center mt-2" data-testid="text-progress">
            {job?.status === 'processing' 
              ? "Processing with AI... This may take 30-60 seconds"
              : "Initializing..."
            }
          </p>
        </div>
      </div>
    </Card>
  );
}
