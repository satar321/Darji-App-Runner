import { useState } from "react";
import { ObjectUploader } from "@workspace/object-storage-web";
import { useRequestUploadUrl } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { Camera, Loader2, X } from "lucide-react";
import { toast } from "sonner";

interface PhotoUploadFieldProps {
  value?: string | null;
  onChange: (url: string) => void;
  className?: string;
}

export function PhotoUploadField({ value, onChange, className = "" }: PhotoUploadFieldProps) {
  const requestUrl = useRequestUploadUrl();
  const [isUploading, setIsUploading] = useState(false);
  const [currentObjectPath, setCurrentObjectPath] = useState<string | null>(null);

  const handleGetParameters = async (file: any) => {
    setIsUploading(true);
    try {
      const response = await requestUrl.mutateAsync({
        data: {
          name: file.name,
          size: file.size,
          contentType: file.type || 'application/octet-stream',
        }
      });
      
      setCurrentObjectPath(response.objectPath);
      
      return {
        method: "PUT" as const,
        url: response.uploadURL,
        headers: {
          "Content-Type": file.type || 'application/octet-stream'
        }
      };
    } catch (err) {
      setIsUploading(false);
      toast.error("فشل في تجهيز الرفع");
      throw err;
    }
  };

  const handleComplete = () => {
    setIsUploading(false);
    if (currentObjectPath) {
      onChange(currentObjectPath);
      toast.success("تم رفع الصورة بنجاح");
    }
  };

  if (value) {
    return (
      <div className={`relative inline-block ${className}`}>
        <div className="w-32 h-32 rounded-lg border overflow-hidden relative group">
          <img 
            src={`/api/storage${value}`} 
            alt="Uploaded photo" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Button 
              type="button" 
              variant="destructive" 
              size="icon" 
              className="w-8 h-8 rounded-full"
              onClick={() => onChange("")}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <ObjectUploader
        maxNumberOfFiles={1}
        maxFileSize={5 * 1024 * 1024} // 5MB
        onGetUploadParameters={handleGetParameters}
        onComplete={handleComplete}
      >
        <div className="border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 transition-colors rounded-lg w-full p-8 flex flex-col items-center justify-center gap-3 text-muted-foreground hover:text-foreground cursor-pointer bg-muted/10 hover:bg-muted/30">
          {isUploading ? (
            <>
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="text-sm font-medium">جاري الرفع...</span>
            </>
          ) : (
            <>
              <div className="p-3 bg-background rounded-full shadow-sm">
                <Camera className="w-6 h-6" />
              </div>
              <div className="text-center space-y-1">
                <p className="font-medium text-sm">اضغط لإضافة صورة</p>
                <p className="text-xs opacity-70">JPG, PNG (الحد الأقصى 5MB)</p>
              </div>
            </>
          )}
        </div>
      </ObjectUploader>
    </div>
  );
}