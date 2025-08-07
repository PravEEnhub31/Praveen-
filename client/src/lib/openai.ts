const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY || "";

interface OpenAIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export class OpenAIService {
  private apiKey: string;
  private baseURL = "https://api.openai.com/v1";

  constructor(apiKey?: string) {
    this.apiKey = apiKey || OPENAI_API_KEY;
    
    if (!this.apiKey) {
      console.warn("OpenAI API key not found. Some features may not work.");
    }
  }

  async chatCompletion(
    messages: ChatMessage[],
    options: {
      model?: string;
      maxTokens?: number;
      temperature?: number;
      responseFormat?: { type: "json_object" };
    } = {}
  ): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OpenAI API key is required");
    }

    const {
      model = "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      maxTokens = 500,
      temperature = 0.7,
      responseFormat,
    } = options;

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: maxTokens,
          temperature,
          ...(responseFormat && { response_format: responseFormat }),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI API error: ${response.status} - ${errorData.error?.message || "Unknown error"}`);
      }

      const data: OpenAIResponse = await response.json();
      return data.choices[0]?.message?.content || "";
    } catch (error) {
      console.error("OpenAI API error:", error);
      throw error;
    }
  }

  async generateBusinessInsight(
    userContext: {
      businessName: string;
      todayProfit: number;
      todaySales: number;
      inventoryCount: number;
      recipeCount: number;
    },
    userMessage: string
  ): Promise<string> {
    const systemPrompt = `You are an AI business coach for ${userContext.businessName}, a small food vendor. 
    Current business data:
    - Today's profit: ₹${userContext.todayProfit}
    - Today's sales: ${userContext.todaySales}
    - Inventory items: ${userContext.inventoryCount}
    - Recipes: ${userContext.recipeCount}
    
    Provide helpful, practical advice in a friendly tone. Use emojis and keep responses concise.
    Focus on actionable insights for small food vendors. Answer in a supportive, encouraging way.`;

    const messages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ];

    return this.chatCompletion(messages, {
      maxTokens: 300,
      temperature: 0.8,
    });
  }

  async extractBillData(ocrText: string): Promise<{
    items: Array<{
      name: string;
      quantity: number;
      unit: string;
      price: number;
    }>;
    vendor: string;
    total: number;
    date: string;
  }> {
    const prompt = `Extract bill information from this OCR text and return JSON:
    ${ocrText}
    
    Return only valid JSON in this format:
    {
      "items": [{"name": "item name", "quantity": number, "unit": "kg/pcs/ltr", "price": number}],
      "vendor": "vendor name",
      "total": number,
      "date": "YYYY-MM-DD"
    }
    
    If the text is unclear or doesn't contain bill information, return an empty structure with empty arrays and zero values.`;

    const messages: ChatMessage[] = [
      { role: "user", content: prompt },
    ];

    try {
      const response = await this.chatCompletion(messages, {
        responseFormat: { type: "json_object" },
        maxTokens: 800,
        temperature: 0.1,
      });

      return JSON.parse(response);
    } catch (error) {
      console.error("Error extracting bill data:", error);
      return {
        items: [],
        vendor: "",
        total: 0,
        date: new Date().toISOString().split('T')[0],
      };
    }
  }

  async extractTransactionFromVoice(transcript: string): Promise<{
    type: "income" | "expense" | "sale";
    description: string;
    amount: number;
    category: string;
    method: "cash" | "upi" | "card";
  } | { error: string }> {
    const prompt = `Extract transaction information from this voice input and return JSON:
    "${transcript}"
    
    Return only valid JSON in this format:
    {
      "type": "income|expense|sale",
      "description": "description",
      "amount": number,
      "category": "inventory|sales|utilities|marketing|other",
      "method": "cash|upi|card"
    }
    
    If no valid transaction is found, return {"error": "No transaction found"}
    
    Examples of valid inputs:
    - "Bought 2kg onion for 80 rupees" -> expense, inventory category
    - "Sold tea for 50 rupees cash" -> sale, sales category
    - "Received payment 200 rupees UPI" -> income, sales category`;

    const messages: ChatMessage[] = [
      { role: "user", content: prompt },
    ];

    try {
      const response = await this.chatCompletion(messages, {
        responseFormat: { type: "json_object" },
        maxTokens: 300,
        temperature: 0.1,
      });

      return JSON.parse(response);
    } catch (error) {
      console.error("Error extracting transaction from voice:", error);
      return { error: "Failed to process voice input" };
    }
  }

  async generateWasteAlert(
    itemName: string,
    wastePercentage: number,
    inventoryLevel: number
  ): Promise<string> {
    const prompt = `Generate a helpful waste alert message for a small food vendor.
    Item: ${itemName}
    Waste percentage: ${wastePercentage}%
    Current inventory: ${inventoryLevel} units
    
    Provide a concise, actionable message with suggestions to reduce waste. Use emojis and keep it friendly.`;

    const messages: ChatMessage[] = [
      { role: "user", content: prompt },
    ];

    return this.chatCompletion(messages, {
      maxTokens: 150,
      temperature: 0.8,
    });
  }

  async analyzeRecipeProfitability(
    recipeName: string,
    cost: number,
    sellingPrice: number,
    margin: number
  ): Promise<string> {
    const prompt = `Analyze the profitability of this recipe for a small food vendor:
    Recipe: ${recipeName}
    Cost: ₹${cost}
    Selling Price: ₹${sellingPrice}
    Profit Margin: ${margin}%
    
    Provide brief advice on pricing and profitability. Use emojis and be encouraging.`;

    const messages: ChatMessage[] = [
      { role: "user", content: prompt },
    ];

    return this.chatCompletion(messages, {
      maxTokens: 200,
      temperature: 0.8,
    });
  }
}

// Export singleton instance
export const openai = new OpenAIService();

// Export individual functions for convenience
export const {
  generateBusinessInsight,
  extractBillData,
  extractTransactionFromVoice,
  generateWasteAlert,
  analyzeRecipeProfitability,
} = openai;
