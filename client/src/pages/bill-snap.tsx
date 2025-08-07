import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BottomNavigation from "@/components/bottom-navigation";
import { ArrowLeft, Camera, Upload, CheckCircle, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function BillSnap() {
  const [, setLocation] = useLocation();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const processBillMutation = useMutation({
    mutationFn: async (imageFile: File) => {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('userId', '1'); // Demo user ID

      const response = await fetch('/api/bills/process', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to process bill');
      }

      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Bill Processed Successfully! 🎉",
          description: `Added ${data.itemsAdded} items to inventory`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/1"] });
        queryClient.invalidateQueries({ queryKey: ["/api/inventory/1"] });
        setLocation("/");
      } else {
        toast({
          title: "Processing Failed",
          description: "Could not extract data from the bill image.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      console.error("Bill processing error:", error);
      toast({
        title: "Upload Error",
        description: "Failed to process the bill. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImageSelect = (file: File) => {
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }
      handleImageSelect(file);
    }
  };

  const handleCameraCapture = () => {
    if (fileInputRef.current) {
      fileInputRef.current.setAttribute('capture', 'environment');
      fileInputRef.current.click();
    }
  };

  const processSelectedImage = () => {
    if (selectedImage) {
      processBillMutation.mutate(selectedImage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="gradient-bg text-black p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            className="text-black hover:bg-black/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-black">📸 Bill Snap AI</h1>
            <p className="text-sm opacity-80">Upload bill & auto-add to stock</p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto p-4 space-y-6">
        {/* Image Preview or Upload Area */}
        <Card className="shadow-lg">
          <CardContent className="p-6">
            {imagePreview ? (
              <div className="space-y-4">
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Selected bill"
                    className="w-full h-64 object-contain bg-gray-50 rounded-lg border"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2"
                  >
                    Change
                  </Button>
                </div>
                
                <Button
                  onClick={processSelectedImage}
                  disabled={processBillMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {processBillMutation.isPending ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing Bill...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4" />
                      <span>Process Bill</span>
                    </div>
                  )}
                </Button>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="bg-gray-100 rounded-2xl h-64 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">📷</div>
                    <p className="text-gray-600 mb-4">Take a photo of your bill</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Button
                    onClick={handleCameraCapture}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Open Camera
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload from Gallery
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-gray-800 mb-3">📋 How it works:</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-start space-x-2">
                <span className="text-primary font-semibold">1.</span>
                <span>Take a clear photo of your purchase bill</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-primary font-semibold">2.</span>
                <span>AI will extract items, quantities, and prices</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-primary font-semibold">3.</span>
                <span>Items are automatically added to your inventory</span>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-primary font-semibold">4.</span>
                <span>Expense is recorded in your transactions</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tips */}
        <Card className="bg-accent/5 border-accent/20">
          <CardContent className="p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-accent mt-0.5" />
              <div>
                <h4 className="font-medium text-accent mb-2">💡 Tips for best results:</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Ensure good lighting</li>
                  <li>• Keep the bill flat and unfolded</li>
                  <li>• Include all corners of the bill</li>
                  <li>• Avoid shadows and reflections</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Processing Status */}
        {processBillMutation.isPending && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div>
                  <p className="font-medium text-primary">Processing your bill...</p>
                  <p className="text-sm text-gray-600">This may take a few seconds</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      <BottomNavigation currentPath="/bill-snap" />
    </div>
  );
}
