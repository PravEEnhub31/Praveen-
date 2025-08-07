import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Mic, MicOff, X, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VoiceInputProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function VoiceInput({ open, onOpenChange }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognition, setRecognition] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const processMutation = useMutation({
    mutationFn: async (transcript: string) => {
      const response = await apiRequest("POST", "/api/voice/process-enhanced", {
        transcript,
        userId: 1, // Demo user ID
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Voice Command Processed!",
          description: data.response || `Action: ${data.action}`,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/1"] });
        queryClient.invalidateQueries({ queryKey: ["/api/waste/analytics/1"] });
        queryClient.invalidateQueries({ queryKey: ["/api/menu/analytics/1"] });
        onOpenChange(false);
      } else {
        toast({
          title: "Could not understand",
          description: data.error || "Please try again with a clearer command.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Processing Error",
        description: "Failed to process voice input. Please try again.",
        variant: "destructive",
      });
    },
  });

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in this browser.",
        variant: "destructive",
      });
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const newRecognition = new SpeechRecognition();
    
    newRecognition.continuous = false;
    newRecognition.interimResults = true;
    newRecognition.lang = 'en-US';

    newRecognition.onstart = () => {
      setIsListening(true);
      setTranscript("");
    };

    newRecognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          setTranscript(event.results[i][0].transcript);
        }
      }
      
      if (finalTranscript) {
        setTranscript(finalTranscript);
        setIsListening(false);
        processMutation.mutate(finalTranscript);
      }
    };

    newRecognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      toast({
        title: "Voice Recognition Error",
        description: "Could not capture voice. Please try again.",
        variant: "destructive",
      });
    };

    newRecognition.onend = () => {
      setIsListening(false);
    };

    setRecognition(newRecognition);
    newRecognition.start();
  };

  const stopListening = () => {
    if (recognition) {
      recognition.stop();
    }
    setIsListening(false);
  };

  const examplePhrases = [
    "Bought 2kg onions for ₹80",
    "Sold 5 cups of tea for ₹50",
    "Purchased sugar 1kg for ₹45",
    "Tea sales ₹240 cash payment",
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-bold text-gray-800">
              🗣️ Voice Input
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Voice Input Area */}
          <div className="text-center">
            <div className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center mb-4 ${
              isListening 
                ? 'bg-success animate-pulse' 
                : processMutation.isPending
                ? 'bg-accent'
                : 'bg-gray-100'
            }`}>
              {processMutation.isPending ? (
                <CheckCircle className="h-12 w-12 text-white" />
              ) : isListening ? (
                <Mic className="h-12 w-12 text-white" />
              ) : (
                <MicOff className="h-12 w-12 text-gray-400" />
              )}
            </div>

            {processMutation.isPending ? (
              <div>
                <p className="text-lg font-medium text-gray-800 mb-2">Processing...</p>
                <p className="text-sm text-gray-600">"{transcript}"</p>
              </div>
            ) : isListening ? (
              <div>
                <p className="text-lg font-medium text-success mb-2">Listening...</p>
                <p className="text-sm text-gray-600">Speak clearly</p>
                {transcript && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">"{transcript}"</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p className="text-lg font-medium text-gray-800 mb-2">
                  Tap to speak
                </p>
                <p className="text-sm text-gray-600">
                  Say your transaction in English, Hindi, or Tamil
                </p>
              </div>
            )}

            <Button
              onClick={isListening ? stopListening : startListening}
              disabled={processMutation.isPending}
              className={`mt-4 px-8 py-3 rounded-full ${
                isListening 
                  ? 'bg-warning hover:bg-warning/90' 
                  : 'bg-primary hover:bg-primary/90'
              }`}
            >
              {isListening ? 'Stop Listening' : 'Start Recording'}
            </Button>
          </div>

          {/* Example Phrases */}
          <div>
            <h4 className="font-medium text-gray-800 mb-3">💡 Example phrases:</h4>
            <div className="space-y-2">
              {examplePhrases.map((phrase, index) => (
                <div
                  key={index}
                  className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => {
                    setTranscript(phrase);
                    processMutation.mutate(phrase);
                  }}
                >
                  "{phrase}"
                </div>
              ))}
            </div>
          </div>

          {/* Multi-language Support */}
          <div className="text-center p-4 bg-primary/5 rounded-lg">
            <p className="text-sm text-primary font-medium">
              🌍 Supports English, Hindi & Tamil
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Switch language in settings
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
