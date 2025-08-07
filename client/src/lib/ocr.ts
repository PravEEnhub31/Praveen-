import { createWorker, Worker } from 'tesseract.js';

export interface OCRResult {
  text: string;
  confidence: number;
}

export class OCRService {
  private worker: Worker | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.worker = await createWorker();
      await this.worker.loadLanguage('eng+hin');
      await this.worker.initialize('eng+hin');
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize OCR worker:', error);
      throw new Error('OCR initialization failed');
    }
  }

  async processImage(imageFile: File | string): Promise<OCRResult> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (!this.worker) {
      throw new Error('OCR worker not initialized');
    }

    try {
      const { data } = await this.worker.recognize(imageFile);
      
      return {
        text: data.text,
        confidence: data.confidence,
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      throw new Error('Failed to process image');
    }
  }

  async processBillImage(imageFile: File): Promise<OCRResult> {
    // Validate file type
    if (!imageFile.type.startsWith('image/')) {
      throw new Error('Invalid file type. Please select an image file.');
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (imageFile.size > maxSize) {
      throw new Error('File too large. Please select an image smaller than 10MB.');
    }

    return this.processImage(imageFile);
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }

  // Utility method to preprocess image for better OCR results
  async preprocessImage(imageFile: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Set canvas size
        canvas.width = img.width;
        canvas.height = img.height;

        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        // Draw image
        ctx.drawImage(img, 0, 0);

        // Apply image processing for better OCR
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Convert to grayscale and increase contrast
        for (let i = 0; i < data.length; i += 4) {
          const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
          
          // Increase contrast
          const contrast = 1.5;
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));
          const newGray = Math.min(255, Math.max(0, factor * (gray - 128) + 128));
          
          data[i] = newGray;     // Red
          data[i + 1] = newGray; // Green
          data[i + 2] = newGray; // Blue
          // Alpha stays the same
        }

        ctx.putImageData(imageData, 0, 0);
        
        // Convert to data URL
        const processedDataUrl = canvas.toDataURL('image/png');
        resolve(processedDataUrl);
      };

      img.onerror = () => {
        reject(new Error('Failed to load image for preprocessing'));
      };

      // Convert file to data URL
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      reader.onerror = () => {
        reject(new Error('Failed to read image file'));
      };
      reader.readAsDataURL(imageFile);
    });
  }

  // Extract structured data from bill text
  extractBillInformation(ocrText: string): {
    items: Array<{ name: string; quantity?: number; price?: number }>;
    total?: number;
    vendor?: string;
    date?: string;
  } {
    const lines = ocrText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    const result = {
      items: [] as Array<{ name: string; quantity?: number; price?: number }>,
      total: undefined as number | undefined,
      vendor: undefined as string | undefined,
      date: undefined as string | undefined,
    };

    // Extract total amount
    for (const line of lines) {
      const totalMatch = line.match(/(?:total|amount|sum)[:\s]*₹?\s*(\d+(?:\.\d{2})?)/i);
      if (totalMatch) {
        result.total = parseFloat(totalMatch[1]);
        break;
      }
    }

    // Extract vendor name (usually first few lines)
    const vendorLine = lines.slice(0, 3).find(line => 
      line.length > 3 && 
      !line.match(/\d/) && 
      !line.toLowerCase().includes('bill') &&
      !line.toLowerCase().includes('receipt')
    );
    if (vendorLine) {
      result.vendor = vendorLine;
    }

    // Extract date
    for (const line of lines) {
      const dateMatch = line.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/);
      if (dateMatch) {
        result.date = dateMatch[1];
        break;
      }
    }

    // Extract items with prices
    for (const line of lines) {
      // Match patterns like: "Item Name 2 x 10 = 20" or "Item Name ₹20"
      const itemMatch = line.match(/^([a-zA-Z\s]+)\s*(?:(\d+)\s*[x×]\s*)?₹?\s*(\d+(?:\.\d{2})?)$/i);
      if (itemMatch) {
        result.items.push({
          name: itemMatch[1].trim(),
          quantity: itemMatch[2] ? parseInt(itemMatch[2]) : undefined,
          price: parseFloat(itemMatch[3]),
        });
      }
    }

    return result;
  }
}

// Export singleton instance
export const ocrService = new OCRService();

// Utility functions
export const processImageForOCR = async (imageFile: File): Promise<OCRResult> => {
  return ocrService.processBillImage(imageFile);
};

export const preprocessImageForBetterOCR = async (imageFile: File): Promise<string> => {
  return ocrService.preprocessImage(imageFile);
};

export const extractBillData = (ocrText: string) => {
  return ocrService.extractBillInformation(ocrText);
};

// Clean up function to call when app unmounts
export const cleanupOCR = async (): Promise<void> => {
  return ocrService.terminate();
};
