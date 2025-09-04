import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Wand2, Lightbulb, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface PromptSectionProps {
  file: File;
  onProcessingStart: (jobId: string) => void;
}

const examples = [
  "Replace 'Chapter 1' with 'Introduction' throughout the document",
  "Highlight all instances of 'important findings' in yellow",
  "Change the conclusion to be more professional and detailed",
  "Rewrite the abstract to avoid AI detection tools"
];

export default function PromptSection({ file, onProcessingStart }: PromptSectionProps) {
  const [prompt, setPrompt] = useState("");
  const [humanizeText, setHumanizeText] = useState(true);
  const [preserveFormatting, setPreserveFormatting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleExampleClick = (example: string) => {
    setPrompt(example);
  };

  const handleProcess = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt required",
        description: "Please enter editing instructions.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();
      formData.append("pdf", file);
      formData.append("prompt", prompt);
      formData.append("humanizeText", humanizeText.toString());
      formData.append("preserveFormatting", preserveFormatting.toString());

      const response = await fetch("/api/pdf/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file");
      }

      const result = await response.json();
      onProcessingStart(result.jobId);

      toast({
        title: "Processing started",
        description: "Your PDF is being processed with AI.",
      });
    } catch (error) {
      console.error("Processing error:", error);
      toast({
        title: "Processing failed",
        description: "Failed to start PDF processing. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="p-8 mb-8 shadow-sm">
      <h3 className="text-xl font-medium text-foreground mb-6 flex items-center">
        <Wand2 className="text-primary mr-3 h-5 w-5" />
        AI Editing Instructions
      </h3>

      {/* Prompt Input */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-foreground mb-3">
          Describe what you want to change:
        </Label>
        <Textarea 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="h-32 resize-none"
          placeholder="Example: In the second paragraph, change 'The system is efficient' to 'The system demonstrates high levels of operational efficiency.' Also highlight the sentence about financial projections."
          data-testid="textarea-prompt"
        />
        <p className="text-sm text-muted-foreground mt-2">
          Be specific about which sections to modify and how you want them changed.
        </p>
      </div>

      {/* Quick Examples */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-foreground mb-3">Quick Examples:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {examples.map((example, index) => (
            <Button
              key={index}
              variant="outline"
              className="text-left p-3 h-auto justify-start text-sm hover:bg-muted hover:border-primary"
              onClick={() => handleExampleClick(example)}
              data-testid={`button-example-${index}`}
            >
              <div className="flex items-start space-x-2">
                <Lightbulb className="text-accent mt-0.5 h-3 w-3 flex-shrink-0" />
                <span className="text-foreground">{example}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Processing Options */}
      <div className="border border-border rounded-md p-4 mb-6 bg-muted/30">
        <h4 className="text-sm font-medium text-foreground mb-3 flex items-center">
          <Shield className="text-accent mr-2 h-4 w-4" />
          Humanization Settings
        </h4>
        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <Checkbox 
              id="humanize"
              checked={humanizeText}
              onCheckedChange={(checked) => setHumanizeText(checked === true)}
              data-testid="checkbox-humanize"
            />
            <Label htmlFor="humanize" className="text-sm text-foreground">
              Apply text humanization to avoid AI detection
            </Label>
          </div>
          <div className="flex items-center space-x-3">
            <Checkbox 
              id="preserve"
              checked={preserveFormatting}
              onCheckedChange={(checked) => setPreserveFormatting(checked === true)}
              data-testid="checkbox-preserve"
            />
            <Label htmlFor="preserve" className="text-sm text-foreground">
              Preserve original formatting strictly
            </Label>
          </div>
        </div>
      </div>

      {/* Process Button */}
      <Button 
        onClick={handleProcess}
        disabled={isProcessing || !prompt.trim()}
        className="w-full py-3 text-lg font-medium"
        data-testid="button-process"
      >
        <Wand2 className="mr-2 h-5 w-5" />
        {isProcessing ? "Processing..." : "Process Document with AI"}
      </Button>
    </Card>
  );
}
