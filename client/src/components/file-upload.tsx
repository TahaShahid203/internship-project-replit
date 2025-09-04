import { useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  uploadedFile: File | null;
}

export default function FileUpload({ onFileUpload, uploadedFile }: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = (file: File) => {
    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select a file smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    onFileUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const removeFile = () => {
    onFileUpload(null as any);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <Card className="p-8 mb-8 shadow-sm">
      <h3 className="text-xl font-medium text-foreground mb-6 flex items-center">
        <Upload className="text-primary mr-3 h-5 w-5" />
        Upload PDF Document
      </h3>
      
      {!uploadedFile ? (
        <div 
          className="border-2 border-dashed border-border rounded-lg p-12 text-center hover:border-primary hover:bg-muted/50 transition-all cursor-pointer"
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          data-testid="upload-area"
        >
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <Upload className="h-8 w-8 text-muted-foreground" />
            </div>
            <h4 className="text-lg font-medium text-foreground mb-2">Drop your PDF here or click to browse</h4>
            <p className="text-muted-foreground mb-4">Supports PDF files up to 10MB</p>
            <Button variant="default" data-testid="button-choose-file">
              Choose File
            </Button>
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept=".pdf"
              onChange={handleFileInputChange}
              data-testid="input-file"
            />
          </div>
        </div>
      ) : (
        <div className="bg-muted rounded-md p-4" data-testid="file-status">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="text-destructive text-xl h-6 w-6" />
              <div>
                <p className="font-medium text-foreground" data-testid="text-filename">{uploadedFile.name}</p>
                <p className="text-sm text-muted-foreground" data-testid="text-filesize">{formatFileSize(uploadedFile.size)}</p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={removeFile}
              data-testid="button-remove-file"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
