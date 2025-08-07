import { pgTable, text, serial, integer, boolean, timestamp, real, varchar, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from 'drizzle-orm';

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").unique(),
  businessName: text("business_name"),
  coins: integer("coins").notNull().default(0),
  language: text("language").notNull().default("en"),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").default(false),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(), // 'income' | 'expense' | 'sale'
  description: text("description").notNull(),
  amount: real("amount").notNull(),
  category: text("category").notNull(),
  method: text("method").notNull(), // 'cash' | 'upi' | 'card'
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  itemName: text("item_name").notNull(),
  quantity: real("quantity").notNull(),
  unit: text("unit").notNull(),
  costPrice: real("cost_price").notNull(),
  expiryDate: timestamp("expiry_date"),
  threshold: real("threshold").notNull().default(10),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  sellingPrice: real("selling_price").notNull(),
  ingredients: text("ingredients").notNull(), // JSON string
  totalCost: real("total_cost").notNull(),
  profit: real("profit").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const wasteAlerts = pgTable("waste_alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  itemName: text("item_name").notNull(),
  wastePercentage: real("waste_percentage").notNull(),
  message: text("message").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  targetDays: integer("target_days").notNull(),
  currentProgress: integer("current_progress").notNull().default(0),
  reward: integer("reward").notNull(),
  isCompleted: boolean("is_completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Advanced Accounting Tables
export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  transactionId: integer("transaction_id").notNull(),
  date: timestamp("date").notNull().defaultNow(),
  reference: text("reference").notNull(),
  description: text("description").notNull(),
  totalAmount: real("total_amount").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const ledgerEntries = pgTable("ledger_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  journalEntryId: integer("journal_entry_id").notNull(),
  accountName: text("account_name").notNull(), // e.g., "Cash", "Stock", "Sales", "Purchases"
  accountType: text("account_type").notNull(), // "asset", "liability", "equity", "income", "expense"
  debitAmount: real("debit_amount").notNull().default(0),
  creditAmount: real("credit_amount").notNull().default(0),
  balance: real("balance").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const gstReports = pgTable("gst_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  totalSales: real("total_sales").notNull(),
  totalPurchases: real("total_purchases").notNull(),
  gstCollected: real("gst_collected").notNull(),
  gstPaid: real("gst_paid").notNull(),
  netGst: real("net_gst").notNull(),
  reportData: text("report_data").notNull(), // JSON string
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const financialReports = pgTable("financial_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  reportType: text("report_type").notNull(), // "profit_loss", "balance_sheet", "trial_balance"
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  reportData: text("report_data").notNull(), // JSON string
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // "whatsapp", "email", "notification"
  frequency: text("frequency").notNull(), // "daily", "weekly", "monthly"
  isActive: boolean("is_active").notNull().default(true),
  lastSent: timestamp("last_sent"),
  settings: text("settings").notNull(), // JSON string for phone/email etc
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Smart Waste Tracking
export const wasteRecords = pgTable("waste_records", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  itemName: text("item_name").notNull(),
  quantityWasted: real("quantity_wasted").notNull(),
  unit: text("unit").notNull(),
  reason: text("reason").notNull(), // "expired", "spoiled", "overcooked", "damaged"
  costLoss: real("cost_loss").notNull(),
  date: timestamp("date").notNull().defaultNow(),
  preventable: boolean("preventable").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Menu Analytics & Optimization
export const menuAnalytics = pgTable("menu_analytics", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  recipeId: integer("recipe_id").notNull(),
  salesCount: integer("sales_count").notNull().default(0),
  totalRevenue: real("total_revenue").notNull().default(0),
  profitMargin: real("profit_margin").notNull(),
  popularityScore: real("popularity_score").notNull().default(0),
  recommendedAction: text("recommended_action"), // "promote", "adjust_price", "remove", "optimize"
  lastAnalyzed: timestamp("last_analyzed").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Sales Pattern Analysis
export const salesPatterns = pgTable("sales_patterns", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  dayOfWeek: integer("day_of_week").notNull(), // 0-6 (Sunday-Saturday)
  hourOfDay: integer("hour_of_day").notNull(), // 0-23
  averageSales: real("average_sales").notNull(),
  peakHours: text("peak_hours").notNull(), // JSON array of peak hours
  recommendedStaffing: integer("recommended_staffing").notNull(),
  inventoryNeeds: text("inventory_needs").notNull(), // JSON string
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Voice Command History
export const voiceCommands = pgTable("voice_commands", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  command: text("command").notNull(),
  transcription: text("transcription").notNull(),
  action: text("action").notNull(), // "add_sale", "update_inventory", "check_stats"
  success: boolean("success").notNull().default(true),
  executedAt: timestamp("executed_at").notNull().defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  timestamp: true,
});

export const insertInventorySchema = createInsertSchema(inventory).omit({
  id: true,
  updatedAt: true,
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({
  id: true,
  createdAt: true,
});

export const insertWasteAlertSchema = createInsertSchema(wasteAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
});

export const insertLedgerEntrySchema = createInsertSchema(ledgerEntries).omit({
  id: true,
  createdAt: true,
});

export const insertGstReportSchema = createInsertSchema(gstReports).omit({
  id: true,
  createdAt: true,
});

export const insertFinancialReportSchema = createInsertSchema(financialReports).omit({
  id: true,
  createdAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertWasteRecordSchema = createInsertSchema(wasteRecords).omit({
  id: true,
  createdAt: true,
});

export const insertMenuAnalyticsSchema = createInsertSchema(menuAnalytics).omit({
  id: true,
  createdAt: true,
});

export const insertSalesPatternSchema = createInsertSchema(salesPatterns).omit({
  id: true,
});

export const insertVoiceCommandSchema = createInsertSchema(voiceCommands).omit({
  id: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = z.infer<typeof insertInventorySchema>;

export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;

export type WasteAlert = typeof wasteAlerts.$inferSelect;
export type InsertWasteAlert = z.infer<typeof insertWasteAlertSchema>;

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;

export type LedgerEntry = typeof ledgerEntries.$inferSelect;
export type InsertLedgerEntry = z.infer<typeof insertLedgerEntrySchema>;

export type GstReport = typeof gstReports.$inferSelect;
export type InsertGstReport = z.infer<typeof insertGstReportSchema>;

export type FinancialReport = typeof financialReports.$inferSelect;
export type InsertFinancialReport = z.infer<typeof insertFinancialReportSchema>;

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;

export type WasteRecord = typeof wasteRecords.$inferSelect;
export type InsertWasteRecord = z.infer<typeof insertWasteRecordSchema>;

export type MenuAnalytics = typeof menuAnalytics.$inferSelect;
export type InsertMenuAnalytics = z.infer<typeof insertMenuAnalyticsSchema>;

export type SalesPattern = typeof salesPatterns.$inferSelect;
export type InsertSalesPattern = z.infer<typeof insertSalesPatternSchema>;

export type VoiceCommand = typeof voiceCommands.$inferSelect;
export type InsertVoiceCommand = z.infer<typeof insertVoiceCommandSchema>;
