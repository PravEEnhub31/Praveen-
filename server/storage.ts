import { 
  users, 
  transactions, 
  inventory, 
  recipes, 
  wasteAlerts, 
  challenges,
  journalEntries,
  ledgerEntries,
  gstReports,
  financialReports,
  alerts,
  wasteRecords,
  menuAnalytics,
  salesPatterns,
  voiceCommands,
  type User, 
  type InsertUser,
  type UpsertUser,
  type Transaction,
  type InsertTransaction,
  type Inventory,
  type InsertInventory,
  type Recipe,
  type InsertRecipe,
  type WasteAlert,
  type InsertWasteAlert,
  type Challenge,
  type InsertChallenge,
  type JournalEntry,
  type InsertJournalEntry,
  type LedgerEntry,
  type InsertLedgerEntry,
  type GstReport,
  type InsertGstReport,
  type FinancialReport,
  type InsertFinancialReport,
  type Alert,
  type InsertAlert,
  type WasteRecord,
  type InsertWasteRecord,
  type MenuAnalytics,
  type InsertMenuAnalytics,
  type SalesPattern,
  type InsertSalesPattern,
  type VoiceCommand,
  type InsertVoiceCommand
} from "@shared/schema";

export interface IStorage {
  // User operations for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Additional user operations
  createUser(user: InsertUser): Promise<User>;
  getUserById(id: string | number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUser(id: string | number, updates: Partial<User>): Promise<User>;
  updateUserCoins(id: string | number, coins: number): Promise<User>;

  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByUserId(userId: number, limit?: number): Promise<Transaction[]>;
  getDailyStats(userId: number): Promise<{
    todayProfit: number;
    todaySales: number;
    totalTransactions: number;
  }>;

  // Inventory
  createInventoryItem(item: InsertInventory): Promise<Inventory>;
  getInventoryByUserId(userId: number): Promise<Inventory[]>;
  updateInventoryItem(id: number, updates: Partial<Inventory>): Promise<Inventory>;
  deleteInventoryItem(id: number): Promise<boolean>;

  // Recipes
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  getRecipesByUserId(userId: number): Promise<Recipe[]>;
  updateRecipe(id: number, updates: Partial<Recipe>): Promise<Recipe>;
  deleteRecipe(id: number): Promise<boolean>;

  // Waste Alerts
  createWasteAlert(alert: InsertWasteAlert): Promise<WasteAlert>;
  getActiveWasteAlerts(userId: number): Promise<WasteAlert[]>;
  deactivateWasteAlert(id: number): Promise<boolean>;

  // Challenges
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getChallengesByUserId(userId: number): Promise<Challenge[]>;
  updateChallengeProgress(id: number, progress: number): Promise<Challenge>;

  // Accounting & Financial
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  createLedgerEntry(entry: InsertLedgerEntry): Promise<LedgerEntry>;
  getLedgerByUserId(userId: number): Promise<LedgerEntry[]>;
  getTrialBalance(userId: number, startDate?: Date, endDate?: Date): Promise<any>;
  getProfitLossStatement(userId: number, startDate: Date, endDate: Date): Promise<any>;
  getBalanceSheet(userId: number, asOfDate: Date): Promise<any>;
  
  // GST Reports
  createGstReport(report: InsertGstReport): Promise<GstReport>;
  getGstReports(userId: number): Promise<GstReport[]>;
  
  // Financial Reports
  createFinancialReport(report: InsertFinancialReport): Promise<FinancialReport>;
  getFinancialReports(userId: number, type?: string): Promise<FinancialReport[]>;
  
  // Alerts
  createAlert(alert: InsertAlert): Promise<Alert>;
  getAlertsByUserId(userId: number): Promise<Alert[]>;
  updateAlert(id: number, updates: Partial<Alert>): Promise<Alert>;

  // Smart Waste Tracking
  createWasteRecord(record: InsertWasteRecord): Promise<WasteRecord>;
  getWasteRecords(userId: number, days?: number): Promise<WasteRecord[]>;
  getWasteAnalytics(userId: number): Promise<{
    totalWasteCost: number;
    preventableWaste: number;
    wasteByReason: any;
    wasteReduction: number;
  }>;

  // Menu Analytics & Optimization
  createMenuAnalytics(analytics: InsertMenuAnalytics): Promise<MenuAnalytics>;
  getMenuAnalytics(userId: number): Promise<MenuAnalytics[]>;
  updateMenuAnalytics(recipeId: number, salesData: any): Promise<MenuAnalytics>;
  getMenuRecommendations(userId: number): Promise<{
    promote: Recipe[];
    optimize: Recipe[];
    remove: Recipe[];
  }>;

  // Sales Pattern Analysis
  createSalesPattern(pattern: InsertSalesPattern): Promise<SalesPattern>;
  getSalesPatterns(userId: number): Promise<SalesPattern[]>;
  analyzeSalesPatterns(userId: number): Promise<{
    peakHours: number[];
    bestDays: string[];
    predictions: any;
  }>;

  // Voice Command History
  createVoiceCommand(command: InsertVoiceCommand): Promise<VoiceCommand>;
  getVoiceCommands(userId: number, limit?: number): Promise<VoiceCommand[]>;

  // Admin functions
  getAllUsers(): Promise<User[]>;
  updateUserStatus(id: number, active: boolean): Promise<User>;
  deleteUser(id: number): Promise<boolean>;
  getAdminDashboard(): Promise<{
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    totalTransactions: number;
    systemHealth: number;
  }>;
  getSystemStats(): Promise<{
    dbStatus: string;
    apiResponseTime: number;
    uptime: number;
    openaiStatus: string;
  }>;
}

export class MemStorage implements IStorage {
  // For Replit Auth compatibility
  async getUser(id: string): Promise<User | undefined> {
    return this.getUserById(parseInt(id));
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(parseInt(userData.id || "0"));
    if (existingUser) {
      return this.updateUser(userData.id!, {
        ...userData,
        updatedAt: new Date(),
      });
    } else {
      return this.createUser({
        username: userData.username || "user",
        businessName: userData.businessName || "Business",
        language: userData.language || "en",
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        profileImageUrl: userData.profileImageUrl,
        isAdmin: userData.isAdmin,
        active: userData.active,
      });
    }
  }

  private users: Map<number, User> = new Map();
  private transactions: Map<number, Transaction> = new Map();
  private inventory: Map<number, Inventory> = new Map();
  private recipes: Map<number, Recipe> = new Map();
  private wasteAlerts: Map<number, WasteAlert> = new Map();
  private challenges: Map<number, Challenge> = new Map();
  private journalEntries: Map<number, JournalEntry> = new Map();
  private ledgerEntries: Map<number, LedgerEntry> = new Map();
  private gstReports: Map<number, GstReport> = new Map();
  private financialReports: Map<number, FinancialReport> = new Map();
  private alerts: Map<number, Alert> = new Map();
  private wasteRecords: Map<number, WasteRecord> = new Map();
  private menuAnalytics: Map<number, MenuAnalytics> = new Map();
  private salesPatterns: Map<number, SalesPattern> = new Map();
  private voiceCommands: Map<number, VoiceCommand> = new Map();
  
  private currentUserId = 5;
  private currentTransactionId = 1;
  private currentInventoryId = 1;
  private currentRecipeId = 1;
  private currentWasteAlertId = 1;
  private currentChallengeId = 1;
  private currentJournalEntryId = 1;
  private currentLedgerEntryId = 1;
  private currentGstReportId = 1;
  private currentFinancialReportId = 1;
  private currentAlertId = 1;
  private currentWasteRecordId = 1;
  private currentMenuAnalyticsId = 1;
  private currentSalesPatternId = 1;
  private currentVoiceCommandId = 1;

  constructor() {
    // Initialize with demo users
    const demoUsers: User[] = [
      {
        id: 1,
        username: "raj_tea_stall",
        businessName: "Raj Tea Stall",
        coins: 1247,
        language: "en",
        email: "raj@example.com",
        firstName: "Raj",
        lastName: "Kumar",
        profileImageUrl: null,
        isAdmin: true,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        username: "suresh_snacks",
        businessName: "Suresh Snack Corner",
        coins: 892,
        language: "hi",
        email: "suresh@example.com",
        firstName: "Suresh",
        lastName: "Patel",
        profileImageUrl: null,
        isAdmin: false,
        active: true,
        createdAt: new Date(Date.now() - 86400000),
        updatedAt: new Date(Date.now() - 86400000),
      },
      {
        id: 3,
        username: "priya_foods",
        businessName: "Priya South Indian Foods",
        coins: 1456,
        language: "ta",
        email: "priya@example.com",
        firstName: "Priya",
        lastName: "Krishnan",
        profileImageUrl: null,
        isAdmin: false,
        active: true,
        createdAt: new Date(Date.now() - 172800000),
        updatedAt: new Date(Date.now() - 172800000),
      },
      {
        id: 4,
        username: "ahmed_biriyani",
        businessName: "Ahmed Biriyani House",
        coins: 2103,
        language: "en",
        email: "ahmed@example.com",
        firstName: "Ahmed",
        lastName: "Khan",
        profileImageUrl: null,
        isAdmin: false,
        active: true,
        createdAt: new Date(Date.now() - 259200000),
        updatedAt: new Date(Date.now() - 259200000),
      }
    ];
    
    demoUsers.forEach(user => this.users.set(user.id as number, user));

    // Initialize with sample challenge
    const sampleChallenge: Challenge = {
      id: 1,
      userId: 1,
      title: "Track all expenses daily",
      description: "Record every expense for 7 days straight",
      targetDays: 7,
      currentProgress: 4,
      reward: 100,
      isCompleted: false,
      createdAt: new Date(),
    };
    this.challenges.set(1, sampleChallenge);

    // Initialize sample recipes
    const sampleRecipes: Recipe[] = [
      {
        id: 1,
        userId: 1,
        name: "Special Masala Tea",
        ingredients: JSON.stringify(["Tea", "Milk", "Sugar", "Masala"]),
        totalCost: 8,
        sellingPrice: 15,
        profit: 7,
        createdAt: new Date(),
      },
      {
        id: 2,
        userId: 1,
        name: "Samosa",
        ingredients: JSON.stringify(["Flour", "Potato", "Onion", "Spices", "Oil"]),
        totalCost: 12,
        sellingPrice: 20,
        profit: 8,
        createdAt: new Date(),
      },
      {
        id: 3,
        userId: 1,
        name: "Plain Biscuits",
        ingredients: JSON.stringify(["Biscuits"]),
        totalCost: 2,
        sellingPrice: 5,
        profit: 3,
        createdAt: new Date(),
      },
      {
        id: 4,
        userId: 1,
        name: "Cheese Sandwich",
        ingredients: JSON.stringify(["Bread", "Cheese", "Butter", "Vegetables"]),
        totalCost: 25,
        sellingPrice: 40,
        profit: 15,
        createdAt: new Date(),
      },
      {
        id: 5,
        userId: 1,
        name: "Cold Coffee",
        ingredients: JSON.stringify(["Coffee", "Milk", "Sugar", "Ice"]),
        totalCost: 15,
        sellingPrice: 35,
        profit: 20,
        createdAt: new Date(),
      }
    ];

    sampleRecipes.forEach(recipe => this.recipes.set(recipe.id, recipe));
    this.currentRecipeId = 6;

    // Initialize sample menu analytics
    const sampleMenuAnalytics: MenuAnalytics[] = [
      {
        id: 1,
        userId: 1,
        recipeId: 1, // Special Masala Tea
        salesCount: 45,
        totalRevenue: 675,
        profitMargin: 0.47, // High profit margin
        popularityScore: 8,
        recommendedAction: "promote",
        lastAnalyzed: new Date(),
        createdAt: new Date(),
      },
      {
        id: 2,
        userId: 1,
        recipeId: 2, // Samosa  
        salesCount: 25,
        totalRevenue: 500,
        profitMargin: 0.40, // Good profit margin
        popularityScore: 6,
        recommendedAction: "promote",
        lastAnalyzed: new Date(),
        createdAt: new Date(),
      },
      {
        id: 3,
        userId: 1,
        recipeId: 3, // Plain Biscuits
        salesCount: 8,
        totalRevenue: 40,
        profitMargin: 0.60, // Very high margin but low sales
        popularityScore: 2,
        recommendedAction: "remove",
        lastAnalyzed: new Date(),
        createdAt: new Date(),
      },
      {
        id: 4,
        userId: 1,
        recipeId: 4, // Cheese Sandwich
        salesCount: 18,
        totalRevenue: 720,
        profitMargin: 0.15, // Low profit margin
        popularityScore: 4,
        recommendedAction: "optimize",
        lastAnalyzed: new Date(),
        createdAt: new Date(),
      },
      {
        id: 5,
        userId: 1,
        recipeId: 5, // Cold Coffee
        salesCount: 32,
        totalRevenue: 1120,
        profitMargin: 0.57, // High profit margin
        popularityScore: 7,
        recommendedAction: "promote",
        lastAnalyzed: new Date(),
        createdAt: new Date(),
      }
    ];

    sampleMenuAnalytics.forEach(analytics => this.menuAnalytics.set(analytics.id, analytics));
    this.currentMenuAnalyticsId = 6;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      coins: insertUser.coins || 0,
      language: insertUser.language || "en",
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async getUserById(id: string | number): Promise<User | undefined> {
    const userId = typeof id === 'string' ? parseInt(id) : id;
    return this.users.get(userId);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const userArray = Array.from(this.users.values());
    return userArray.find(user => user.email === email);
  }

  async updateUser(id: string | number, updates: Partial<User>): Promise<User> {
    const userId = typeof id === 'string' ? parseInt(id) : id;
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, ...updates };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async updateUserCoins(id: string | number, coins: number): Promise<User> {
    const userId = typeof id === 'string' ? parseInt(id) : id;
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, coins };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentTransactionId++;
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      timestamp: new Date(),
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getTransactionsByUserId(userId: number, limit = 10): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async getDailyStats(userId: number): Promise<{
    todayProfit: number;
    todaySales: number;
    totalTransactions: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTransactions = Array.from(this.transactions.values())
      .filter(t => t.userId === userId && t.timestamp >= today);

    const todayProfit = todayTransactions
      .filter(t => t.type === 'income' || t.type === 'sale')
      .reduce((sum, t) => sum + t.amount, 0) -
      todayTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const todaySales = todayTransactions
      .filter(t => t.type === 'sale')
      .length;

    return {
      todayProfit,
      todaySales,
      totalTransactions: todayTransactions.length,
    };
  }

  async createInventoryItem(insertItem: InsertInventory): Promise<Inventory> {
    const id = this.currentInventoryId++;
    const item: Inventory = {
      ...insertItem,
      id,
      expiryDate: insertItem.expiryDate || null,
      threshold: insertItem.threshold || 10,
      updatedAt: new Date(),
    };
    this.inventory.set(id, item);
    return item;
  }

  async getInventoryByUserId(userId: number): Promise<Inventory[]> {
    return Array.from(this.inventory.values())
      .filter(item => item.userId === userId);
  }

  async updateInventoryItem(id: number, updates: Partial<Inventory>): Promise<Inventory> {
    const item = this.inventory.get(id);
    if (!item) throw new Error("Inventory item not found");
    
    const updatedItem = { ...item, ...updates, updatedAt: new Date() };
    this.inventory.set(id, updatedItem);
    return updatedItem;
  }

  async deleteInventoryItem(id: number): Promise<boolean> {
    return this.inventory.delete(id);
  }

  async createRecipe(insertRecipe: InsertRecipe): Promise<Recipe> {
    const id = this.currentRecipeId++;
    const recipe: Recipe = {
      ...insertRecipe,
      id,
      createdAt: new Date(),
    };
    this.recipes.set(id, recipe);
    return recipe;
  }

  async getRecipesByUserId(userId: number): Promise<Recipe[]> {
    return Array.from(this.recipes.values())
      .filter(recipe => recipe.userId === userId);
  }

  async updateRecipe(id: number, updates: Partial<Recipe>): Promise<Recipe> {
    const recipe = this.recipes.get(id);
    if (!recipe) throw new Error("Recipe not found");
    
    const updatedRecipe = { ...recipe, ...updates };
    this.recipes.set(id, updatedRecipe);
    return updatedRecipe;
  }

  async deleteRecipe(id: number): Promise<boolean> {
    return this.recipes.delete(id);
  }

  async createWasteAlert(insertAlert: InsertWasteAlert): Promise<WasteAlert> {
    const id = this.currentWasteAlertId++;
    const alert: WasteAlert = {
      ...insertAlert,
      id,
      isActive: insertAlert.isActive ?? true,
      createdAt: new Date(),
    };
    this.wasteAlerts.set(id, alert);
    return alert;
  }

  async getActiveWasteAlerts(userId: number): Promise<WasteAlert[]> {
    return Array.from(this.wasteAlerts.values())
      .filter(alert => alert.userId === userId && alert.isActive);
  }

  async deactivateWasteAlert(id: number): Promise<boolean> {
    const alert = this.wasteAlerts.get(id);
    if (!alert) return false;
    
    this.wasteAlerts.set(id, { ...alert, isActive: false });
    return true;
  }

  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const id = this.currentChallengeId++;
    const challenge: Challenge = {
      ...insertChallenge,
      id,
      currentProgress: insertChallenge.currentProgress || 0,
      isCompleted: insertChallenge.isCompleted || false,
      createdAt: new Date(),
    };
    this.challenges.set(id, challenge);
    return challenge;
  }

  async getChallengesByUserId(userId: number): Promise<Challenge[]> {
    return Array.from(this.challenges.values())
      .filter(challenge => challenge.userId === userId);
  }

  async updateChallengeProgress(id: number, progress: number): Promise<Challenge> {
    const challenge = this.challenges.get(id);
    if (!challenge) throw new Error("Challenge not found");
    
    const updatedChallenge = { 
      ...challenge, 
      currentProgress: progress,
      isCompleted: progress >= challenge.targetDays 
    };
    this.challenges.set(id, updatedChallenge);
    return updatedChallenge;
  }

  // Accounting & Financial Methods
  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const id = this.currentJournalEntryId++;
    const entry: JournalEntry = {
      ...insertEntry,
      id,
      date: insertEntry.date || new Date(),
      createdAt: new Date(),
    };
    this.journalEntries.set(id, entry);
    return entry;
  }

  async createLedgerEntry(insertEntry: InsertLedgerEntry): Promise<LedgerEntry> {
    const id = this.currentLedgerEntryId++;
    const entry: LedgerEntry = {
      ...insertEntry,
      id,
      createdAt: new Date(),
    };
    this.ledgerEntries.set(id, entry);
    return entry;
  }

  async getLedgerByUserId(userId: number): Promise<LedgerEntry[]> {
    return Array.from(this.ledgerEntries.values())
      .filter(entry => entry.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getTrialBalance(userId: number, startDate?: Date, endDate?: Date): Promise<any> {
    const ledgerEntries = Array.from(this.ledgerEntries.values())
      .filter(entry => entry.userId === userId);

    const accountBalances: { [key: string]: { debit: number; credit: number; type: string } } = {};

    ledgerEntries.forEach(entry => {
      if (!accountBalances[entry.accountName]) {
        accountBalances[entry.accountName] = { debit: 0, credit: 0, type: entry.accountType };
      }
      accountBalances[entry.accountName].debit += entry.debitAmount;
      accountBalances[entry.accountName].credit += entry.creditAmount;
    });

    const trialBalance = Object.entries(accountBalances).map(([accountName, balance]) => {
      const netBalance = balance.debit - balance.credit;
      return {
        accountName,
        accountType: balance.type,
        debitBalance: netBalance > 0 ? netBalance : 0,
        creditBalance: netBalance < 0 ? Math.abs(netBalance) : 0,
      };
    });

    const totalDebits = trialBalance.reduce((sum, acc) => sum + acc.debitBalance, 0);
    const totalCredits = trialBalance.reduce((sum, acc) => sum + acc.creditBalance, 0);

    return {
      accounts: trialBalance,
      totalDebits,
      totalCredits,
      isBalanced: Math.abs(totalDebits - totalCredits) < 0.01,
    };
  }

  async getProfitLossStatement(userId: number, startDate: Date, endDate: Date): Promise<any> {
    const transactions = Array.from(this.transactions.values())
      .filter(t => t.userId === userId && t.timestamp >= startDate && t.timestamp <= endDate);

    const revenue = transactions
      .filter(t => t.type === 'sale' || t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const grossProfit = revenue - expenses;

    // Calculate by category
    const expensesByCategory: { [key: string]: number } = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
      });

    return {
      period: { startDate, endDate },
      revenue,
      grossProfit,
      expenses,
      netProfit: grossProfit,
      expenseBreakdown: expensesByCategory,
      profitMargin: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
    };
  }

  async getBalanceSheet(userId: number, asOfDate: Date): Promise<any> {
    const ledgerEntries = Array.from(this.ledgerEntries.values())
      .filter(entry => entry.userId === userId && entry.createdAt <= asOfDate);

    const balances: { [key: string]: { balance: number; type: string } } = {};

    ledgerEntries.forEach(entry => {
      if (!balances[entry.accountName]) {
        balances[entry.accountName] = { balance: 0, type: entry.accountType };
      }
      balances[entry.accountName].balance += entry.debitAmount - entry.creditAmount;
    });

    const assets = Object.entries(balances)
      .filter(([_, data]) => data.type === 'asset')
      .map(([name, data]) => ({ name, amount: Math.max(0, data.balance) }));

    const liabilities = Object.entries(balances)
      .filter(([_, data]) => data.type === 'liability')
      .map(([name, data]) => ({ name, amount: Math.max(0, -data.balance) }));

    const equity = Object.entries(balances)
      .filter(([_, data]) => data.type === 'equity')
      .map(([name, data]) => ({ name, amount: Math.max(0, -data.balance) }));

    const totalAssets = assets.reduce((sum, a) => sum + a.amount, 0);
    const totalLiabilities = liabilities.reduce((sum, l) => sum + l.amount, 0);
    const totalEquity = equity.reduce((sum, e) => sum + e.amount, 0);

    return {
      asOfDate,
      assets,
      liabilities,
      equity,
      totalAssets,
      totalLiabilities,
      totalEquity,
      isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 0.01,
    };
  }

  // GST Reports
  async createGstReport(insertReport: InsertGstReport): Promise<GstReport> {
    const id = this.currentGstReportId++;
    const report: GstReport = {
      ...insertReport,
      id,
      createdAt: new Date(),
    };
    this.gstReports.set(id, report);
    return report;
  }

  async getGstReports(userId: number): Promise<GstReport[]> {
    return Array.from(this.gstReports.values())
      .filter(report => report.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Financial Reports
  async createFinancialReport(insertReport: InsertFinancialReport): Promise<FinancialReport> {
    const id = this.currentFinancialReportId++;
    const report: FinancialReport = {
      ...insertReport,
      id,
      createdAt: new Date(),
    };
    this.financialReports.set(id, report);
    return report;
  }

  async getFinancialReports(userId: number, type?: string): Promise<FinancialReport[]> {
    return Array.from(this.financialReports.values())
      .filter(report => report.userId === userId && (!type || report.reportType === type))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Alerts
  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = this.currentAlertId++;
    const alert: Alert = {
      ...insertAlert,
      id,
      isActive: insertAlert.isActive ?? true,
      lastSent: insertAlert.lastSent || null,
      createdAt: new Date(),
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async getAlertsByUserId(userId: number): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter(alert => alert.userId === userId);
  }

  async updateAlert(id: number, updates: Partial<Alert>): Promise<Alert> {
    const alert = this.alerts.get(id);
    if (!alert) throw new Error("Alert not found");
    
    const updatedAlert = { ...alert, ...updates };
    this.alerts.set(id, updatedAlert);
    return updatedAlert;
  }

  // Smart Waste Tracking Implementation
  async createWasteRecord(insertRecord: InsertWasteRecord): Promise<WasteRecord> {
    const id = this.currentWasteRecordId++;
    const record: WasteRecord = {
      ...insertRecord,
      id,
      date: insertRecord.date || new Date(),
      preventable: insertRecord.preventable ?? true,
      createdAt: new Date(),
    };
    this.wasteRecords.set(id, record);
    return record;
  }

  async getWasteRecords(userId: number, days?: number): Promise<WasteRecord[]> {
    const records = Array.from(this.wasteRecords.values())
      .filter(record => record.userId === userId);
    
    if (days) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      return records.filter(record => record.date >= cutoffDate);
    }
    
    return records;
  }

  async getWasteAnalytics(userId: number): Promise<{
    totalWasteCost: number;
    preventableWaste: number;
    wasteByReason: any;
    wasteReduction: number;
  }> {
    const records = await this.getWasteRecords(userId, 30);
    const totalWasteCost = records.reduce((sum, r) => sum + r.costLoss, 0);
    const preventableWaste = records.filter(r => r.preventable).reduce((sum, r) => sum + r.costLoss, 0);
    
    const wasteByReason = records.reduce((acc, r) => {
      acc[r.reason] = (acc[r.reason] || 0) + r.costLoss;
      return acc;
    }, {} as any);

    const lastMonth = await this.getWasteRecords(userId, 60);
    const previousMonth = lastMonth.filter(r => {
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 60);
      const halfMonthAgo = new Date();
      halfMonthAgo.setDate(halfMonthAgo.getDate() - 30);
      return r.date >= monthAgo && r.date < halfMonthAgo;
    });
    
    const previousWasteCost = previousMonth.reduce((sum, r) => sum + r.costLoss, 0);
    const wasteReduction = previousWasteCost > 0 ? ((previousWasteCost - totalWasteCost) / previousWasteCost) * 100 : 0;

    return {
      totalWasteCost,
      preventableWaste,
      wasteByReason,
      wasteReduction,
    };
  }

  // Menu Analytics Implementation
  async createMenuAnalytics(insertAnalytics: InsertMenuAnalytics): Promise<MenuAnalytics> {
    const id = this.currentMenuAnalyticsId++;
    const analytics: MenuAnalytics = {
      ...insertAnalytics,
      id,
      salesCount: insertAnalytics.salesCount || 0,
      totalRevenue: insertAnalytics.totalRevenue || 0,
      popularityScore: insertAnalytics.popularityScore || 0,
      lastAnalyzed: new Date(),
      createdAt: new Date(),
    };
    this.menuAnalytics.set(id, analytics);
    return analytics;
  }

  async getMenuAnalytics(userId: number): Promise<MenuAnalytics[]> {
    return Array.from(this.menuAnalytics.values())
      .filter(analytics => analytics.userId === userId);
  }

  async updateMenuAnalytics(recipeId: number, salesData: any): Promise<MenuAnalytics> {
    const existing = Array.from(this.menuAnalytics.values())
      .find(a => a.recipeId === recipeId);
    
    if (existing) {
      const updated = {
        ...existing,
        salesCount: existing.salesCount + 1,
        totalRevenue: existing.totalRevenue + salesData.amount,
        popularityScore: existing.popularityScore + 1,
        lastAnalyzed: new Date(),
      };
      this.menuAnalytics.set(existing.id, updated);
      return updated;
    }
    
    // Create new analytics record
    return this.createMenuAnalytics({
      userId: salesData.userId,
      recipeId,
      profitMargin: salesData.profitMargin || 0,
      salesCount: 1,
      totalRevenue: salesData.amount,
      popularityScore: 1,
    });
  }

  async getMenuRecommendations(userId: number): Promise<{
    promote: Recipe[];
    optimize: Recipe[];
    remove: Recipe[];
  }> {
    const analytics = await this.getMenuAnalytics(userId);
    const recipes = await this.getRecipesByUserId(userId);
    
    const promote = recipes.filter(recipe => {
      const data = analytics.find(a => a.recipeId === recipe.id);
      return data && data.profitMargin > 0.3 && data.popularityScore > 5;
    });
    
    const optimize = recipes.filter(recipe => {
      const data = analytics.find(a => a.recipeId === recipe.id);
      return data && data.profitMargin < 0.2 && data.popularityScore > 3;
    });
    
    const remove = recipes.filter(recipe => {
      const data = analytics.find(a => a.recipeId === recipe.id);
      return data && data.popularityScore < 2 && data.profitMargin < 0.1;
    });
    
    return { promote, optimize, remove };
  }

  // Sales Pattern Analysis
  async createSalesPattern(insertPattern: InsertSalesPattern): Promise<SalesPattern> {
    const id = this.currentSalesPatternId++;
    const pattern: SalesPattern = {
      ...insertPattern,
      id,
      updatedAt: new Date(),
    };
    this.salesPatterns.set(id, pattern);
    return pattern;
  }

  async getSalesPatterns(userId: number): Promise<SalesPattern[]> {
    return Array.from(this.salesPatterns.values())
      .filter(pattern => pattern.userId === userId);
  }

  async analyzeSalesPatterns(userId: number): Promise<{
    peakHours: number[];
    bestDays: string[];
    predictions: any;
  }> {
    const transactions = await this.getTransactionsByUserId(userId, 100);
    const sales = transactions.filter(t => t.type === 'sale');
    
    // Analyze peak hours
    const hourCounts = sales.reduce((acc, sale) => {
      const hour = sale.timestamp.getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);
    
    const peakHours = Object.entries(hourCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => parseInt(hour));
    
    // Analyze best days
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayCounts = sales.reduce((acc, sale) => {
      const day = dayNames[sale.timestamp.getDay()];
      acc[day] = (acc[day] || 0) + sale.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const bestDays = Object.entries(dayCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([day]) => day);
    
    const predictions = {
      nextWeekSales: sales.length > 0 ? sales.reduce((sum, s) => sum + s.amount, 0) * 1.1 : 0,
      recommendedHours: peakHours,
      suggestedInventory: "Based on patterns, stock more items for " + peakHours.map(h => `${h}:00`).join(', '),
    };
    
    return { peakHours, bestDays, predictions };
  }

  // Voice Command History
  async createVoiceCommand(insertCommand: InsertVoiceCommand): Promise<VoiceCommand> {
    const id = this.currentVoiceCommandId++;
    const command: VoiceCommand = {
      ...insertCommand,
      id,
      success: insertCommand.success ?? true,
      executedAt: new Date(),
    };
    this.voiceCommands.set(id, command);
    return command;
  }

  async getVoiceCommands(userId: number, limit?: number): Promise<VoiceCommand[]> {
    const commands = Array.from(this.voiceCommands.values())
      .filter(cmd => cmd.userId === userId)
      .sort((a, b) => b.executedAt.getTime() - a.executedAt.getTime());
    
    return limit ? commands.slice(0, limit) : commands;
  }

  // Admin functions
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async updateUserStatus(id: number, active: boolean): Promise<User> {
    const user = this.users.get(id);
    if (!user) {
      throw new Error("User not found");
    }
    const updatedUser = { ...user, active } as User;
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = this.users.delete(id);
    // Also delete related data
    Array.from(this.transactions.keys())
      .filter(key => this.transactions.get(key)?.userId === id)
      .forEach(key => this.transactions.delete(key));
    
    Array.from(this.inventory.keys())
      .filter(key => this.inventory.get(key)?.userId === id)
      .forEach(key => this.inventory.delete(key));
    
    return result;
  }

  async getAdminDashboard(): Promise<{
    totalUsers: number;
    activeUsers: number;
    totalRevenue: number;
    totalTransactions: number;
    systemHealth: number;
  }> {
    const users = Array.from(this.users.values());
    const transactions = Array.from(this.transactions.values());
    
    const totalRevenue = transactions
      .filter(t => t.type === 'sale')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalUsers: users.length,
      activeUsers: users.filter(u => (u as any).active !== false).length,
      totalRevenue,
      totalTransactions: transactions.length,
      systemHealth: 98
    };
  }

  async getSystemStats(): Promise<{
    dbStatus: string;
    apiResponseTime: number;
    uptime: number;
    openaiStatus: string;
  }> {
    return {
      dbStatus: "Online",
      apiResponseTime: 127,
      uptime: 99.9,
      openaiStatus: "Active"
    };
  }
}

export const storage = new MemStorage();
