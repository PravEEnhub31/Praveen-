import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, isAdmin } from "./replitAuth";
import { 
  insertTransactionSchema, 
  insertInventorySchema, 
  insertRecipeSchema,
  insertWasteAlertSchema
} from "@shared/schema";
import OpenAI from "openai";
import multer from "multer";
import { createWorker, Worker } from "tesseract.js";

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || "your-openai-api-key" 
});

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication middleware
  await setupAuth(app);

  // Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Simple auth for demo - in production use proper password hashing
      if (email && password) {
        const user = await storage.getUserByEmail(email);
        if (user) {
          // Create session
          (req.session as any).user = {
            id: user.id,
            username: user.username,
            businessName: user.businessName,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            isAdmin: user.isAdmin || false
          };
          res.json({ success: true, user });
        } else {
          res.status(401).json({ message: "Invalid credentials" });
        }
      } else {
        res.status(400).json({ message: "Email and password required" });
      }
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { email, password, businessName, firstName, lastName } = req.body;
      
      if (!email || !password || !businessName || !firstName || !lastName) {
        return res.status(400).json({ message: "All fields required" });
      }

      // Check if user exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Create new user
      const username = email.split('@')[0] + '_' + businessName.toLowerCase().replace(/\s+/g, '_');
      const newUser = await storage.upsertUser({
        username,
        businessName,
        email,
        firstName,
        lastName,
        isAdmin: false,
        active: true,
      });

      // Create session
      (req.session as any).user = {
        id: newUser.id,
        username: newUser.username,
        businessName: newUser.businessName,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        isAdmin: newUser.isAdmin || false
      };

      res.json({ success: true, user: newUser });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Signup failed" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub || req.user?.id || "1";
      const user = await storage.getUser(userId);
      if (!user) {
        // Create default user for development
        const newUser = await storage.upsertUser({
          id: userId,
          username: "raj_tea_stall",
          businessName: "Raj Tea Stall",
          email: req.user?.claims?.email || "raj@example.com",
          firstName: req.user?.claims?.first_name || "Raj",
          lastName: req.user?.claims?.last_name || "Kumar",
          profileImageUrl: req.user?.claims?.profile_image_url,
          isAdmin: true,
          active: true,
        });
        return res.json(newUser);
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Admin routes
  app.get("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/dashboard", isAdmin, async (req, res) => {
    try {
      const dashboard = await storage.getAdminDashboard();
      res.json(dashboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch admin dashboard" });
    }
  });

  app.get("/api/admin/system-stats", isAdmin, async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system stats" });
    }
  });

  app.put("/api/admin/users/:id/status", isAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { active } = req.body;
      const user = await storage.updateUserStatus(userId, active);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user status" });
    }
  });

  app.delete("/api/admin/users/:id", isAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const success = await storage.deleteUser(userId);
      res.json({ success });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete user" });
    }
  });
  
  // User routes
  app.get("/api/user/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUserById(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUserById(userId);
      const stats = await storage.getDailyStats(userId);
      const recentTransactions = await storage.getTransactionsByUserId(userId, 3);
      const challenges = await storage.getChallengesByUserId(userId);
      const wasteAlerts = await storage.getActiveWasteAlerts(userId);
      const inventory = await storage.getInventoryByUserId(userId);

      // Calculate health score based on various factors
      let healthScore = 70; // Base score
      if (stats.todayProfit > 1000) healthScore += 15;
      if (wasteAlerts.length === 0) healthScore += 10;
      if (inventory.length > 0) healthScore += 5;

      const stockLevel = inventory.length > 5 ? "Good" : inventory.length > 2 ? "Low" : "Critical";
      const wasteLevel = wasteAlerts.length > 0 ? "High" : "3%";

      res.json({
        user,
        healthScore: Math.min(healthScore, 100),
        todayProfit: stats.todayProfit,
        todaySales: stats.todaySales,
        stockLevel,
        wasteLevel,
        recentTransactions,
        challenges: challenges[0] || null,
        wasteAlerts
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard data" });
    }
  });

  // Transactions with Auto Journal Generation
  app.post("/api/transactions", async (req, res) => {
    try {
      const transaction = insertTransactionSchema.parse(req.body);
      const result = await storage.createTransaction(transaction);
      
      // Auto-generate journal entries based on transaction type
      const journalEntry = await storage.createJournalEntry({
        userId: transaction.userId,
        transactionId: result.id,
        reference: `TXN-${result.id}`,
        description: transaction.description,
        totalAmount: transaction.amount,
      });

      // Create corresponding ledger entries based on transaction type
      let debitAccount = "";
      let creditAccount = "";
      
      switch (transaction.type) {
        case "sale":
          debitAccount = "Cash";
          creditAccount = "Sales Revenue";
          break;
        case "expense":
          if (transaction.category === "inventory") {
            debitAccount = "Inventory";
            creditAccount = "Cash";
          } else {
            debitAccount = transaction.category === "utilities" ? "Utilities Expense" : 
                          transaction.category === "marketing" ? "Marketing Expense" : "General Expense";
            creditAccount = "Cash";
          }
          break;
        case "income":
          debitAccount = "Cash";
          creditAccount = "Other Income";
          break;
      }

      // Create debit entry
      await storage.createLedgerEntry({
        userId: transaction.userId,
        journalEntryId: journalEntry.id,
        accountName: debitAccount,
        accountType: debitAccount.includes("Cash") ? "asset" : 
                    debitAccount.includes("Inventory") ? "asset" :
                    debitAccount.includes("Expense") ? "expense" : "income",
        debitAmount: transaction.amount,
        creditAmount: 0,
        balance: transaction.amount,
      });

      // Create credit entry
      await storage.createLedgerEntry({
        userId: transaction.userId,
        journalEntryId: journalEntry.id,
        accountName: creditAccount,
        accountType: creditAccount.includes("Revenue") ? "income" :
                    creditAccount.includes("Income") ? "income" :
                    creditAccount.includes("Cash") ? "asset" : "liability",
        debitAmount: 0,
        creditAmount: transaction.amount,
        balance: -transaction.amount,
      });

      res.json({ transaction: result, journalEntry, message: "Transaction recorded with automatic journal entries" });
    } catch (error) {
      console.error("Transaction creation error:", error);
      res.status(400).json({ error: "Invalid transaction data" });
    }
  });

  app.get("/api/transactions/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const transactions = await storage.getTransactionsByUserId(userId, limit);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Inventory
  app.post("/api/inventory", async (req, res) => {
    try {
      const item = insertInventorySchema.parse(req.body);
      const result = await storage.createInventoryItem(item);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Invalid inventory data" });
    }
  });

  app.get("/api/inventory/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const inventory = await storage.getInventoryByUserId(userId);
      res.json(inventory);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inventory" });
    }
  });

  // Recipes
  app.post("/api/recipes", async (req, res) => {
    try {
      const recipe = insertRecipeSchema.parse(req.body);
      const result = await storage.createRecipe(recipe);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: "Invalid recipe data" });
    }
  });

  app.get("/api/recipes/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const recipes = await storage.getRecipesByUserId(userId);
      res.json(recipes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recipes" });
    }
  });

  // AI Chat
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, userId } = req.body;
      
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Get user context
      const user = await storage.getUserById(userId);
      const stats = await storage.getDailyStats(userId);
      const inventory = await storage.getInventoryByUserId(userId);
      const recipes = await storage.getRecipesByUserId(userId);

      const systemPrompt = `You are an AI business coach for ${user?.businessName || 'a small food vendor'}. 
      Current business data:
      - Today's profit: ₹${stats.todayProfit}
      - Today's sales: ${stats.todaySales}
      - Inventory items: ${inventory.length}
      - Recipes: ${recipes.length}
      
      Provide helpful, practical advice in a friendly tone. Use emojis and keep responses concise.
      Focus on actionable insights for small food vendors.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 300,
      });

      const reply = response.choices[0].message.content;
      res.json({ reply });
    } catch (error) {
      console.error("AI Chat error:", error);
      res.status(500).json({ error: "Failed to get AI response" });
    }
  });

  // Bill OCR Processing
  app.post("/api/bills/process", upload.single('image'), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image provided" });
      }

      const { userId } = req.body;
      
      // Process image with Tesseract OCR
      const worker: Worker = await createWorker();
      await (worker as any).loadLanguage('eng+hin');
      await (worker as any).initialize('eng+hin');
      
      const { data: { text } } = await worker.recognize(req.file.buffer);
      await worker.terminate();

      // Use OpenAI to extract structured data from OCR text
      const extractionPrompt = `Extract bill information from this OCR text and return JSON:
      ${text}
      
      Return only valid JSON in this format:
      {
        "items": [{"name": "item name", "quantity": number, "unit": "kg/pcs", "price": number}],
        "vendor": "vendor name",
        "total": number,
        "date": "YYYY-MM-DD"
      }`;

      const extractionResponse = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: extractionPrompt }],
        response_format: { type: "json_object" },
      });

      const billData = JSON.parse(extractionResponse.choices[0].message.content || "{}");
      
      // Auto-add items to inventory and create expense transaction
      if (billData.items && Array.isArray(billData.items)) {
        for (const item of billData.items) {
          if (item.name && item.quantity && item.price) {
            await storage.createInventoryItem({
              userId: parseInt(userId),
              itemName: item.name,
              quantity: item.quantity,
              unit: item.unit || 'pcs',
              costPrice: item.price,
              threshold: 10,
            });
          }
        }

        // Create expense transaction with auto journal entries
        if (billData.total) {
          const transaction = await storage.createTransaction({
            userId: parseInt(userId),
            type: 'expense',
            description: `Purchase from ${billData.vendor || 'Vendor'}`,
            amount: billData.total,
            category: 'inventory',
            method: 'cash',
          });

          // Auto-generate journal entries for bill scan
          const journalEntry = await storage.createJournalEntry({
            userId: parseInt(userId),
            transactionId: transaction.id,
            reference: `BILL-${transaction.id}`,
            description: `Bill scan: ${billData.vendor || 'Vendor'}`,
            totalAmount: billData.total,
          });

          // Debit Inventory, Credit Cash
          await storage.createLedgerEntry({
            userId: parseInt(userId),
            journalEntryId: journalEntry.id,
            accountName: "Inventory",
            accountType: "asset",
            debitAmount: billData.total,
            creditAmount: 0,
            balance: billData.total,
          });

          await storage.createLedgerEntry({
            userId: parseInt(userId),
            journalEntryId: journalEntry.id,
            accountName: "Cash",
            accountType: "asset",
            debitAmount: 0,
            creditAmount: billData.total,
            balance: -billData.total,
          });
        }
      }

      res.json({ 
        success: true, 
        billData,
        itemsAdded: billData.items?.length || 0 
      });
    } catch (error) {
      console.error("OCR Processing error:", error);
      res.status(500).json({ error: "Failed to process bill image" });
    }
  });

  // Voice to text processing
  app.post("/api/voice/process", async (req, res) => {
    try {
      const { transcript, userId } = req.body;
      
      if (!transcript) {
        return res.status(400).json({ error: "Transcript is required" });
      }

      // Use OpenAI to extract transaction data from voice input
      const extractionPrompt = `Extract transaction information from this voice input and return JSON:
      "${transcript}"
      
      Return only valid JSON in this format:
      {
        "type": "income|expense|sale",
        "description": "description",
        "amount": number,
        "category": "category",
        "method": "cash|upi|card"
      }
      
      If no valid transaction is found, return {"error": "No transaction found"}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [{ role: "user", content: extractionPrompt }],
        response_format: { type: "json_object" },
      });

      const transactionData = JSON.parse(response.choices[0].message.content || "{}");
      
      if (transactionData.error) {
        return res.json({ success: false, error: transactionData.error });
      }

      // Create transaction
      const transaction = await storage.createTransaction({
        userId: parseInt(userId),
        ...transactionData,
      });

      res.json({ success: true, transaction });
    } catch (error) {
      console.error("Voice processing error:", error);
      res.status(500).json({ error: "Failed to process voice input" });
    }
  });

  // Update user profile
  app.patch("/api/user/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const updates = req.body;
      const user = await storage.updateUser(userId, updates);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user profile" });
    }
  });

  // Update user coins
  app.patch("/api/user/:id/coins", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { coins } = req.body;
      const user = await storage.updateUserCoins(userId, coins);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update coins" });
    }
  });

  // Advanced Financial Reporting Endpoints
  
  // Generate Trial Balance
  app.get("/api/reports/trial-balance/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;
      
      const trialBalance = await storage.getTrialBalance(userId, start, end);
      res.json(trialBalance);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate trial balance" });
    }
  });

  // Generate Profit & Loss Statement
  app.get("/api/reports/profit-loss/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ error: "Start date and end date are required" });
      }
      
      const start = new Date(startDate as string);
      const end = new Date(endDate as string);
      
      const profitLoss = await storage.getProfitLossStatement(userId, start, end);
      res.json(profitLoss);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate profit & loss statement" });
    }
  });

  // Generate Balance Sheet
  app.get("/api/reports/balance-sheet/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { asOfDate } = req.query;
      
      const date = asOfDate ? new Date(asOfDate as string) : new Date();
      const balanceSheet = await storage.getBalanceSheet(userId, date);
      res.json(balanceSheet);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate balance sheet" });
    }
  });

  // GST Reports
  app.post("/api/reports/gst", async (req, res) => {
    try {
      const { userId, periodStart, periodEnd } = req.body;
      
      // Calculate GST data from transactions
      const start = new Date(periodStart);
      const end = new Date(periodEnd);
      
      const profitLoss = await storage.getProfitLossStatement(userId, start, end);
      
      const gstRate = 0.18; // 18% GST
      const gstCollected = profitLoss.revenue * gstRate;
      const gstPaid = profitLoss.expenses * gstRate;
      const netGst = gstCollected - gstPaid;
      
      const gstReport = await storage.createGstReport({
        userId,
        periodStart: start,
        periodEnd: end,
        totalSales: profitLoss.revenue,
        totalPurchases: profitLoss.expenses,
        gstCollected,
        gstPaid,
        netGst,
        reportData: JSON.stringify({
          ...profitLoss,
          gstDetails: { gstCollected, gstPaid, netGst, gstRate }
        })
      });
      
      res.json(gstReport);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate GST report" });
    }
  });

  app.get("/api/reports/gst/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const reports = await storage.getGstReports(userId);
      res.json(reports);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch GST reports" });
    }
  });

  // Financial ratio analysis
  app.get("/api/reports/ratios/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { asOfDate } = req.query;
      
      const date = asOfDate ? new Date(asOfDate as string) : new Date();
      const balanceSheet = await storage.getBalanceSheet(userId, date);
      
      const startDate = new Date(date);
      startDate.setMonth(startDate.getMonth() - 1);
      const profitLoss = await storage.getProfitLossStatement(userId, startDate, date);
      
      // Calculate key ratios
      const currentRatio = balanceSheet.totalAssets / Math.max(balanceSheet.totalLiabilities, 1);
      const profitMargin = profitLoss.profitMargin;
      const debtToEquity = balanceSheet.totalLiabilities / Math.max(balanceSheet.totalEquity, 1);
      const returnOnAssets = (profitLoss.netProfit / Math.max(balanceSheet.totalAssets, 1)) * 100;
      
      const ratios = {
        liquidity: {
          currentRatio,
          quickRatio: currentRatio * 0.8, // Simplified calculation
        },
        profitability: {
          profitMargin,
          returnOnAssets,
          returnOnEquity: (profitLoss.netProfit / Math.max(balanceSheet.totalEquity, 1)) * 100,
        },
        efficiency: {
          assetTurnover: profitLoss.revenue / Math.max(balanceSheet.totalAssets, 1),
          inventoryTurnover: 12, // Simplified - could be calculated from inventory data
        },
        leverage: {
          debtToEquity,
          debtToAssets: balanceSheet.totalLiabilities / Math.max(balanceSheet.totalAssets, 1),
        }
      };
      
      res.json(ratios);
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate financial ratios" });
    }
  });

  // Auto-generate journal entries for transactions
  app.post("/api/accounting/auto-journal", async (req, res) => {
    try {
      const { transactionId } = req.body;
      
      // This would be called automatically when transactions are created
      // For now, this is a placeholder for the auto-journal generation feature
      res.json({ success: true, message: "Auto-journal generation will be implemented with transaction hooks" });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate journal entries" });
    }
  });

  // INNOVATIVE FEATURES API ROUTES

  // Smart Waste Tracking
  app.post("/api/waste/record", async (req, res) => {
    try {
      const wasteData = req.body;
      const record = await storage.createWasteRecord(wasteData);
      res.json(record);
    } catch (error) {
      res.status(500).json({ error: "Failed to create waste record" });
    }
  });

  app.get("/api/waste/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { days } = req.query;
      const records = await storage.getWasteRecords(userId, days ? parseInt(days as string) : undefined);
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch waste records" });
    }
  });

  app.get("/api/waste/analytics/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const analytics = await storage.getWasteAnalytics(userId);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to get waste analytics" });
    }
  });

  // Menu Analytics & Optimization
  app.get("/api/menu/analytics/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const analytics = await storage.getMenuAnalytics(userId);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to get menu analytics" });
    }
  });

  app.get("/api/menu/recommendations/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const recommendations = await storage.getMenuRecommendations(userId);
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to get menu recommendations" });
    }
  });

  app.post("/api/menu/analytics/update", async (req, res) => {
    try {
      const { recipeId, salesData } = req.body;
      const analytics = await storage.updateMenuAnalytics(recipeId, salesData);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to update menu analytics" });
    }
  });

  // Sales Pattern Analysis
  app.get("/api/sales/patterns/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const patterns = await storage.getSalesPatterns(userId);
      res.json(patterns);
    } catch (error) {
      res.status(500).json({ error: "Failed to get sales patterns" });
    }
  });

  app.get("/api/sales/analyze/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const analysis = await storage.analyzeSalesPatterns(userId);
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze sales patterns" });
    }
  });

  // Voice Command History
  app.post("/api/voice/command", async (req, res) => {
    try {
      const commandData = req.body;
      const command = await storage.createVoiceCommand(commandData);
      res.json(command);
    } catch (error) {
      res.status(500).json({ error: "Failed to create voice command record" });
    }
  });

  app.get("/api/voice/history/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { limit } = req.query;
      const commands = await storage.getVoiceCommands(userId, limit ? parseInt(limit as string) : undefined);
      res.json(commands);
    } catch (error) {
      res.status(500).json({ error: "Failed to get voice command history" });
    }
  });

  // Enhanced Voice Processing with AI
  app.post("/api/voice/process-enhanced", async (req, res) => {
    try {
      const { transcript, userId } = req.body;
      
      if (!transcript) {
        return res.status(400).json({ error: "Transcript is required" });
      }

      // Record voice command
      await storage.createVoiceCommand({
        userId: parseInt(userId),
        command: transcript,
        transcription: transcript,
        action: "processing",
        success: true,
      });

      // Enhanced AI processing for more complex commands
      const enhancedPrompt = `Analyze this voice command and determine the best action:
      "${transcript}"
      
      Return JSON with:
      {
        "action": "add_sale|update_inventory|check_stats|waste_record|menu_optimize|sales_analysis",
        "confidence": 0.0-1.0,
        "data": {extracted data based on action},
        "response": "user-friendly response message"
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: enhancedPrompt }],
        response_format: { type: "json_object" },
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || "{}");
      
      // Execute the action based on AI analysis
      let result = null;
      switch (aiResponse.action) {
        case "add_sale":
          if (aiResponse.data.amount) {
            result = await storage.createTransaction({
              userId: parseInt(userId),
              type: "sale",
              description: aiResponse.data.description || "Voice sale",
              amount: aiResponse.data.amount,
              category: aiResponse.data.category || "food",
              method: aiResponse.data.method || "cash",
            });
          }
          break;
        case "waste_record":
          if (aiResponse.data.item && aiResponse.data.quantity) {
            result = await storage.createWasteRecord({
              userId: parseInt(userId),
              itemName: aiResponse.data.item,
              quantityWasted: aiResponse.data.quantity,
              unit: aiResponse.data.unit || "pcs",
              reason: aiResponse.data.reason || "spoiled",
              costLoss: aiResponse.data.cost || 0,
            });
          }
          break;
        case "check_stats":
          result = await storage.getDailyStats(parseInt(userId));
          break;
      }

      res.json({ 
        success: true, 
        action: aiResponse.action,
        confidence: aiResponse.confidence,
        response: aiResponse.response,
        result 
      });
    } catch (error) {
      console.error("Enhanced voice processing error:", error);
      res.status(500).json({ error: "Failed to process enhanced voice command" });
    }
  });

  // Admin routes
  app.get("/api/admin/dashboard", async (req, res) => {
    try {
      const adminData = await storage.getAdminDashboard();
      res.json(adminData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch admin dashboard data" });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/system-stats", async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system stats" });
    }
  });

  app.patch("/api/admin/users/:id/status", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { active } = req.body;
      const updatedUser = await storage.updateUserStatus(userId, active);
      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user status" });
    }
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const success = await storage.deleteUser(userId);
      if (success) {
        res.json({ message: "User deleted successfully" });
      } else {
        res.status(404).json({ error: "User not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
