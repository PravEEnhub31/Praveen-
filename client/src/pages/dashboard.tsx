import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import BottomNavigation from "@/components/bottom-navigation";
import AICoachModal from "@/components/ai-coach-modal";
import VoiceInput from "@/components/voice-input";
import { useState } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/language";
import { useAuth } from "@/hooks/useAuth";
import { 
  Camera, 
  Mic, 
  Globe, 
  Bell, 
  Plus,
  TrendingUp,
  Package,
  Trash2,
  BarChart3,
  LogOut
} from "lucide-react";

export default function Dashboard() {
  const { user: authUser } = useAuth();
  const [, setLocation] = useLocation();
  const [showAICoach, setShowAICoach] = useState(false);
  const [showVoiceInput, setShowVoiceInput] = useState(false);
  const { getText, currentLanguage } = useLanguage();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["/api/dashboard/1"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🍴</div>
          <p className="text-gray-600">Loading your business data...</p>
        </div>
      </div>
    );
  }

  const data = dashboardData || {} as any;
  const user = data.user || { businessName: "Your Business", coins: 0 };
  const healthScore = data.healthScore || 85;
  const todayProfit = data.todayProfit || 2340;
  const todaySales = data.todaySales || 47;
  const stockLevel = data.stockLevel || "Good";
  const wasteLevel = data.wasteLevel || "3%";
  const recentTransactions = data.recentTransactions || [];
  const wasteAlerts = data.wasteAlerts || [];
  const challenge = data.challenges || {
    title: "Track all expenses daily",
    currentProgress: 4,
    targetDays: 7,
    reward: 100
  };

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="gradient-bg text-black p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-primary font-bold text-lg">🍴</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-black">SmartBizMate</h1>
              <p className="text-sm opacity-80">{user.businessName}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-primary/10 rounded-full px-3 py-1">
              <span className="text-accent text-lg coin-animation">🪙</span>
              <span className="font-semibold text-black">{user.coins?.toLocaleString()}</span>
            </div>
            
            <Button variant="ghost" size="icon" className="text-black hover:bg-black/10 relative">
              <Globe className="h-4 w-4" />
              <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 text-xs bg-blue-100 text-blue-800">
                {currentLanguage.toUpperCase()}
              </Badge>
            </Button>
            
            <Button variant="ghost" size="icon" className="text-black hover:bg-black/10 relative">
              <Bell className="h-4 w-4" />
              {wasteAlerts?.length > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 bg-warning text-xs">
                  {wasteAlerts.length}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        {/* Business Health Score */}
        <Card className="mb-6 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">📊 {getText("businessHealth")}</h2>
              <div className="flex items-center space-x-2">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{healthScore}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Health Score</p>
                  <p className="text-success font-semibold">
                    {healthScore >= 80 ? "Great! 📈" : healthScore >= 60 ? "Good 👍" : "Needs Work 📉"}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl mb-1">💰</div>
                <p className="text-xs text-gray-600">Profit</p>
                <p className="font-semibold text-success">{formatCurrency(todayProfit)}</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">📦</div>
                <p className="text-xs text-gray-600">Stock</p>
                <p className="font-semibold text-secondary">{stockLevel}</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🗑️</div>
                <p className="text-xs text-gray-600">Waste</p>
                <p className="font-semibold text-warning">{wasteLevel}</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">📈</div>
                <p className="text-xs text-gray-600">Sales</p>
                <p className="font-semibold text-primary">{todaySales}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card 
            className="bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => setLocation("/bill-snap")}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="text-3xl">📸</div>
                <Camera className="h-6 w-6 opacity-80" />
              </div>
              <h3 className="font-bold text-lg mb-1">Bill Snap AI</h3>
              <p className="text-sm opacity-90">Upload bill & auto-add to stock</p>
            </CardContent>
          </Card>
          
          <Card 
            className="bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => setShowVoiceInput(true)}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <div className="text-3xl">🗣️</div>
                <Mic className="h-6 w-6 opacity-80" />
              </div>
              <h3 className="font-bold text-lg mb-1">Voice Entry</h3>
              <p className="text-sm opacity-90">Say: "Bought 2kg onion ₹80"</p>
            </CardContent>
          </Card>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card 
            className="shadow-md cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation("/recipe-costing")}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-2xl">🍱</div>
                <Badge variant="secondary" className="bg-accent/10 text-accent">
                  New Recipe
                </Badge>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Recipe Costing</h3>
              <p className="text-sm text-gray-600 mb-3">Calculate profit per dish</p>
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">1 Samosa</span>
                  <span className="font-semibold text-success">₹6.50</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-2xl">📉</div>
                <Badge variant="destructive" className="bg-warning/10 text-warning">
                  {wasteAlerts?.length || 0} Alerts
                </Badge>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Wastage Alerts</h3>
              <p className="text-sm text-gray-600 mb-3">AI monitors your waste</p>
              <div className="bg-warning/5 border border-warning/20 rounded-lg p-3">
                <p className="text-sm text-warning">
                  {wasteAlerts?.length > 0 
                    ? `⚠️ ${wasteAlerts[0].message}` 
                    : "✅ No waste alerts"}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="shadow-md cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation("/smart-analytics")}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-2xl">🤖</div>
                <Badge className="bg-success/10 text-success text-xs">New!</Badge>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Smart Analytics</h3>
              <p className="text-sm text-gray-600 mb-3">AI-powered insights</p>
              <div className="bg-success/5 border border-success/20 rounded-lg p-3">
                <p className="text-sm text-success">🗣️ Enhanced Voice Commands</p>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="shadow-md cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setLocation("/games")}
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-2xl">🎮</div>
                <Badge className="bg-purple-100 text-purple-800 text-xs">Fun!</Badge>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Fun Games</h3>
              <p className="text-sm text-gray-600 mb-3">Play games & earn coins</p>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                <p className="text-sm text-purple-700">🏆 Memory • Guessing • Tea Rush</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card className="shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">💳 Recent Activity</h2>
              <Button 
                variant="ghost" 
                className="text-primary"
                onClick={() => setLocation("/reports")}
              >
                View All
              </Button>
            </div>
            
            <div className="space-y-3">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent transactions</p>
                  <p className="text-sm">Start adding transactions to see them here</p>
                </div>
              ) : (
                recentTransactions.map((transaction: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'income' || transaction.type === 'sale' 
                          ? 'bg-success/10' 
                          : 'bg-warning/10'
                      }`}>
                        <span className={transaction.type === 'income' || transaction.type === 'sale' ? 'text-success' : 'text-warning'}>
                          {transaction.type === 'income' || transaction.type === 'sale' ? '💰' : '📦'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{transaction.description}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(transaction.timestamp).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${
                        transaction.type === 'income' || transaction.type === 'sale' 
                          ? 'text-success' 
                          : 'text-warning'
                      }`}>
                        {transaction.type === 'income' || transaction.type === 'sale' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{transaction.method}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Gamification Progress */}
        <Card className="bg-gradient-to-r from-accent/10 to-primary/10 shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">🎮 Weekly Challenge</h2>
              <div className="flex items-center space-x-2">
                <span className="text-accent font-bold">
                  {challenge.currentProgress}/{challenge.targetDays}
                </span>
                <span className="text-sm text-gray-600">days</span>
              </div>
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm font-medium text-gray-700">{challenge.title}</p>
                <span className="text-xs text-gray-500">Reward: {challenge.reward}🪙</span>
              </div>
              <Progress 
                value={(challenge.currentProgress / challenge.targetDays) * 100} 
                className="h-3"
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex space-x-1">
                {Array.from({ length: challenge.targetDays }, (_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                      i < challenge.currentProgress
                        ? 'bg-success text-white'
                        : 'bg-gray-300 text-gray-500'
                    }`}
                  >
                    {i < challenge.currentProgress ? '✓' : i + 1}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-20 right-4 w-16 h-16 rounded-full shadow-lg z-40"
        onClick={() => setShowVoiceInput(true)}
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Bottom Navigation */}
      <BottomNavigation currentPath="/" />

      {/* Modals */}
      <AICoachModal open={showAICoach} onOpenChange={setShowAICoach} />
      <VoiceInput open={showVoiceInput} onOpenChange={setShowVoiceInput} />
    </div>
  );
}
