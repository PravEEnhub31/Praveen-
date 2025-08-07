import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import BottomNavigation from "@/components/bottom-navigation";
import { 
  ArrowLeft, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download, 
  BarChart3,
  FileText,
  Calculator,
  PieChart,
  DollarSign,
  Target,
  Activity
} from "lucide-react";
import { useLocation } from "wouter";

export default function Reports() {
  const [, setLocation] = useLocation();
  const [selectedPeriod, setSelectedPeriod] = useState("month");
  const [reportType, setReportType] = useState("overview");

  const { data: dashboardData } = useQuery({
    queryKey: ["/api/dashboard/1"],
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["/api/transactions/1"],
    queryFn: async () => {
      const response = await fetch("/api/transactions/1?limit=50");
      return response.json();
    },
  });

  // Financial Reports Queries
  const { data: trialBalance } = useQuery({
    queryKey: ["/api/reports/trial-balance/1"],
    queryFn: async () => {
      const response = await fetch("/api/reports/trial-balance/1");
      return response.json();
    },
  });

  const { data: profitLossData } = useQuery({
    queryKey: ["/api/reports/profit-loss/1", selectedPeriod],
    queryFn: async () => {
      const endDate = new Date();
      const startDate = new Date();
      
      switch (selectedPeriod) {
        case "week":
          startDate.setDate(endDate.getDate() - 7);
          break;
        case "month":
          startDate.setMonth(endDate.getMonth() - 1);
          break;
        case "quarter":
          startDate.setMonth(endDate.getMonth() - 3);
          break;
        case "year":
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
      }
      
      const response = await fetch(`/api/reports/profit-loss/1?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`);
      return response.json();
    },
  });

  const { data: balanceSheet } = useQuery({
    queryKey: ["/api/reports/balance-sheet/1"],
    queryFn: async () => {
      const response = await fetch("/api/reports/balance-sheet/1");
      return response.json();
    },
  });

  const { data: ratios } = useQuery({
    queryKey: ["/api/reports/ratios/1"],
    queryFn: async () => {
      const response = await fetch("/api/reports/ratios/1");
      return response.json();
    },
  });

  const { data: gstReports = [] } = useQuery({
    queryKey: ["/api/reports/gst/1"],
    queryFn: async () => {
      const response = await fetch("/api/reports/gst/1");
      return response.json();
    },
  });

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;
  const formatPercentage = (percent: number) => `${percent >= 0 ? '+' : ''}${percent.toFixed(1)}%`;

  const exportReport = (type: string) => {
    // This would generate and download Excel/PDF reports
    const reportData = {
      profitLoss: profitLossData,
      balanceSheet,
      trialBalance,
      ratios,
      type,
      period: selectedPeriod,
      generatedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smartbizmate-${type}-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="gradient-bg text-black p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/")}
              className="text-black hover:bg-black/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-black">📊 Financial Reports</h1>
              <p className="text-sm opacity-80">Complete accounting & analytics</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="bg-primary/10 border-border text-black w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-black hover:bg-black/10"
              onClick={() => exportReport(reportType)}
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <Tabs value={reportType} onValueChange={setReportType} className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 w-full">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="financial" className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Financial</span>
            </TabsTrigger>
            <TabsTrigger value="analysis" className="flex items-center space-x-2">
              <Calculator className="h-4 w-4" />
              <span>Analysis</span>
            </TabsTrigger>
            <TabsTrigger value="gst" className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4" />
              <span>GST</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-2xl">💰</div>
                    <Badge variant="default" className="bg-success">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {formatPercentage(profitLossData?.profitMargin || 0)}
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold text-success">{formatCurrency(profitLossData?.netProfit || 0)}</p>
                  <p className="text-sm text-gray-600">Net Profit</p>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-2xl">📈</div>
                    <Badge variant="secondary">
                      {formatCurrency(profitLossData?.revenue || 0)}
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(profitLossData?.revenue || 0)}</p>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-2xl">💸</div>
                    <Badge variant="outline">
                      {formatCurrency(profitLossData?.expenses || 0)}
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold text-gray-700">{formatCurrency(profitLossData?.expenses || 0)}</p>
                  <p className="text-sm text-gray-600">Total Expenses</p>
                </CardContent>
              </Card>

              <Card className="shadow-lg">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-2xl">🎯</div>
                    <Badge variant="secondary">
                      {dashboardData?.healthScore || 85}/100
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold text-accent">{dashboardData?.healthScore || 85}</p>
                  <p className="text-sm text-gray-600">Business Health</p>
                </CardContent>
              </Card>
            </div>

            {/* Business Health Insights */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Business Health Analysis</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-success">💪 Strengths</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-success rounded-full"></span>
                        <span>Profitable business with {formatPercentage(profitLossData?.profitMargin || 0)} margin</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-success rounded-full"></span>
                        <span>Consistent revenue generation</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-success rounded-full"></span>
                        <span>Active inventory management</span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-semibold text-warning">⚠️ Areas for Improvement</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-warning rounded-full"></span>
                        <span>Track daily expenses more consistently</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-warning rounded-full"></span>
                        <span>Implement cost reduction strategies</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-warning rounded-full"></span>
                        <span>Optimize inventory turnover</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Financial Statements Tab */}
          <TabsContent value="financial" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Profit & Loss Statement */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Profit & Loss Statement</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => exportReport('profit-loss')}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Export
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="font-medium">Revenue</span>
                      <span className="font-bold text-success">{formatCurrency(profitLossData?.revenue || 0)}</span>
                    </div>
                    
                    <div className="pl-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Sales Revenue</span>
                        <span>{formatCurrency(profitLossData?.revenue || 0)}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="font-medium">Expenses</span>
                      <span className="font-bold text-gray-700">{formatCurrency(profitLossData?.expenses || 0)}</span>
                    </div>

                    {profitLossData?.expenseBreakdown && Object.entries(profitLossData.expenseBreakdown).map(([category, amount]: [string, any]) => (
                      <div key={category} className="flex justify-between pl-4">
                        <span className="text-sm text-gray-600 capitalize">{category}</span>
                        <span>{formatCurrency(amount)}</span>
                      </div>
                    ))}

                    <div className="flex justify-between items-center py-2 border-t-2 border-gray-200">
                      <span className="font-bold">Net Profit</span>
                      <span className={`font-bold text-lg ${(profitLossData?.netProfit || 0) >= 0 ? 'text-success' : 'text-error'}`}>
                        {formatCurrency(profitLossData?.netProfit || 0)}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Profit Margin</span>
                      <span className="font-medium">{formatPercentage(profitLossData?.profitMargin || 0)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Balance Sheet */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChart className="h-5 w-5" />
                    <span>Balance Sheet</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => exportReport('balance-sheet')}
                    >
                      <Download className="h-3 w-3 mr-1" />
                      Export
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="font-medium">Assets</span>
                      <span className="font-bold">{formatCurrency(balanceSheet?.totalAssets || 0)}</span>
                    </div>

                    {balanceSheet?.assets?.map((asset: any) => (
                      <div key={asset.name} className="flex justify-between pl-4">
                        <span className="text-sm text-gray-600">{asset.name}</span>
                        <span>{formatCurrency(asset.amount)}</span>
                      </div>
                    ))}

                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="font-medium">Liabilities</span>
                      <span className="font-bold">{formatCurrency(balanceSheet?.totalLiabilities || 0)}</span>
                    </div>

                    {balanceSheet?.liabilities?.map((liability: any) => (
                      <div key={liability.name} className="flex justify-between pl-4">
                        <span className="text-sm text-gray-600">{liability.name}</span>
                        <span>{formatCurrency(liability.amount)}</span>
                      </div>
                    ))}

                    <div className="flex justify-between items-center py-2 border-b">
                      <span className="font-medium">Equity</span>
                      <span className="font-bold">{formatCurrency(balanceSheet?.totalEquity || 0)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-t-2 border-gray-200">
                      <span className="font-bold">Total Liabilities + Equity</span>
                      <span className="font-bold text-lg">
                        {formatCurrency((balanceSheet?.totalLiabilities || 0) + (balanceSheet?.totalEquity || 0))}
                      </span>
                    </div>

                    {balanceSheet?.isBalanced && (
                      <div className="text-center text-sm text-success font-medium">
                        ✓ Balance Sheet is Balanced
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Trial Balance */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calculator className="h-5 w-5" />
                  <span>Trial Balance</span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => exportReport('trial-balance')}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Export
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2">Account Name</th>
                        <th className="text-left py-2">Type</th>
                        <th className="text-right py-2">Debit</th>
                        <th className="text-right py-2">Credit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trialBalance?.accounts?.map((account: any, index: number) => (
                        <tr key={index} className="border-b">
                          <td className="py-2">{account.accountName}</td>
                          <td className="py-2 capitalize">{account.accountType}</td>
                          <td className="py-2 text-right">{account.debitBalance ? formatCurrency(account.debitBalance) : '-'}</td>
                          <td className="py-2 text-right">{account.creditBalance ? formatCurrency(account.creditBalance) : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t-2 border-gray-200 font-bold">
                        <td className="py-2" colSpan={2}>Total</td>
                        <td className="py-2 text-right">{formatCurrency(trialBalance?.totalDebits || 0)}</td>
                        <td className="py-2 text-right">{formatCurrency(trialBalance?.totalCredits || 0)}</td>
                      </tr>
                    </tfoot>
                  </table>
                  
                  {trialBalance?.isBalanced && (
                    <div className="text-center text-sm text-success font-medium mt-4">
                      ✓ Trial Balance is Balanced
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Financial Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Liquidity Ratios */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Liquidity Ratios</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Current Ratio</span>
                    <Badge variant={ratios?.liquidity?.currentRatio >= 1.5 ? "default" : "destructive"}>
                      {ratios?.liquidity?.currentRatio?.toFixed(2) || "0.00"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Quick Ratio</span>
                    <Badge variant={ratios?.liquidity?.quickRatio >= 1.0 ? "default" : "destructive"}>
                      {ratios?.liquidity?.quickRatio?.toFixed(2) || "0.00"}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Current ratio above 1.5 indicates good liquidity position
                  </p>
                </CardContent>
              </Card>

              {/* Profitability Ratios */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Profitability Ratios</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Profit Margin</span>
                    <Badge variant={ratios?.profitability?.profitMargin >= 10 ? "default" : "destructive"}>
                      {formatPercentage(ratios?.profitability?.profitMargin || 0)}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>ROA</span>
                    <Badge variant={ratios?.profitability?.returnOnAssets >= 5 ? "default" : "destructive"}>
                      {formatPercentage(ratios?.profitability?.returnOnAssets || 0)}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>ROE</span>
                    <Badge variant={ratios?.profitability?.returnOnEquity >= 10 ? "default" : "destructive"}>
                      {formatPercentage(ratios?.profitability?.returnOnEquity || 0)}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Higher ratios indicate better profitability
                  </p>
                </CardContent>
              </Card>

              {/* Efficiency Ratios */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Efficiency Ratios</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Asset Turnover</span>
                    <Badge variant="secondary">
                      {ratios?.efficiency?.assetTurnover?.toFixed(2) || "0.00"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Inventory Turnover</span>
                    <Badge variant="secondary">
                      {ratios?.efficiency?.inventoryTurnover?.toFixed(2) || "0.00"}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Higher turnover ratios indicate efficient asset utilization
                  </p>
                </CardContent>
              </Card>

              {/* Leverage Ratios */}
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Leverage Ratios</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Debt to Equity</span>
                    <Badge variant={ratios?.leverage?.debtToEquity <= 1.0 ? "default" : "destructive"}>
                      {ratios?.leverage?.debtToEquity?.toFixed(2) || "0.00"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Debt to Assets</span>
                    <Badge variant={ratios?.leverage?.debtToAssets <= 0.5 ? "default" : "destructive"}>
                      {ratios?.leverage?.debtToAssets?.toFixed(2) || "0.00"}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-600 mt-2">
                    Lower leverage ratios indicate lower financial risk
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* GST Reports Tab */}
          <TabsContent value="gst" className="space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <DollarSign className="h-5 w-5" />
                  <span>GST Reports</span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => exportReport('gst')}
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Export GST Return
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {gstReports.length > 0 ? (
                  <div className="space-y-4">
                    {gstReports.map((report: any) => (
                      <div key={report.id} className="p-4 border rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Period</p>
                            <p className="font-medium">
                              {new Date(report.periodStart).toLocaleDateString()} - {new Date(report.periodEnd).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Total Sales</p>
                            <p className="font-medium">{formatCurrency(report.totalSales)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">GST Collected</p>
                            <p className="font-medium text-success">{formatCurrency(report.gstCollected)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Net GST</p>
                            <p className={`font-medium ${report.netGst >= 0 ? 'text-success' : 'text-error'}`}>
                              {formatCurrency(report.netGst)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No GST reports generated yet</p>
                    <p className="text-sm">GST reports will appear here when you have sufficient transaction data</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <BottomNavigation currentPath="/reports" />
    </div>
  );
}