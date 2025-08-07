import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import BottomNavigation from "@/components/bottom-navigation";
import { 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  AlertTriangle, 
  CheckCircle,
  BarChart3,
  Clock,
  Target,
  Lightbulb,
  Mic
} from "lucide-react";

export default function SmartAnalytics() {
  const [wasteForm, setWasteForm] = useState({
    itemName: "",
    quantityWasted: "",
    unit: "pcs",
    reason: "expired",
    costLoss: "",
  });

  // Fetch waste analytics
  const { data: wasteAnalytics, isLoading: wasteLoading } = useQuery({
    queryKey: ["/api/waste/analytics/1"],
  });

  // Fetch waste records
  const { data: wasteRecords } = useQuery({
    queryKey: ["/api/waste/1"],
  });

  // Fetch menu analytics
  const { data: menuAnalytics } = useQuery({
    queryKey: ["/api/menu/analytics/1"],
  });

  // Fetch menu recommendations
  const { data: menuRecommendations } = useQuery({
    queryKey: ["/api/menu/recommendations/1"],
  });

  // Fetch sales patterns
  const { data: salesAnalysis } = useQuery({
    queryKey: ["/api/sales/analyze/1"],
  });

  // Create waste record mutation
  const createWasteMutation = useMutation({
    mutationFn: async (wasteData: any) => {
      const response = await apiRequest("POST", "/api/waste/record", {
        userId: 1,
        ...wasteData,
        quantityWasted: parseFloat(wasteData.quantityWasted),
        costLoss: parseFloat(wasteData.costLoss),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Waste record added successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/waste/analytics/1"] });
      queryClient.invalidateQueries({ queryKey: ["/api/waste/1"] });
      setWasteForm({
        itemName: "",
        quantityWasted: "",
        unit: "pcs",
        reason: "expired",
        costLoss: "",
      });
    },
  });

  const handleWasteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (wasteForm.itemName && wasteForm.quantityWasted && wasteForm.costLoss) {
      createWasteMutation.mutate(wasteForm);
    }
  };

  const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`;

  return (
    <div className="min-h-screen bg-gray-50 pb-16">
      <header className="bg-white shadow-sm p-4">
        <h1 className="text-2xl font-bold text-black">Smart Analytics</h1>
        <p className="text-gray-600">AI-powered insights for your business</p>
      </header>

      <main className="p-4 space-y-6">
        <Tabs defaultValue="waste" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="waste">Waste</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="sales">Sales</TabsTrigger>
            <TabsTrigger value="voice">Voice</TabsTrigger>
          </TabsList>

          {/* Waste Tracking Tab */}
          <TabsContent value="waste" className="space-y-4">
            {/* Waste Analytics Overview */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Waste Cost (30 days)</CardTitle>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">
                    {wasteAnalytics ? formatCurrency(wasteAnalytics.totalWasteCost) : "₹0.00"}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Preventable: {wasteAnalytics ? formatCurrency(wasteAnalytics.preventableWaste) : "₹0.00"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Waste Reduction</CardTitle>
                  {wasteAnalytics?.wasteReduction > 0 ? (
                    <TrendingDown className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-destructive" />
                  )}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {wasteAnalytics?.wasteReduction.toFixed(1)}%
                  </div>
                  <p className="text-xs text-gray-600 mt-1">vs previous month</p>
                </CardContent>
              </Card>
            </div>

            {/* Waste by Reason */}
            {wasteAnalytics?.wasteByReason && (
              <Card>
                <CardHeader>
                  <CardTitle>Waste Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(wasteAnalytics.wasteByReason).map(([reason, cost]: [string, any]) => (
                    <div key={reason} className="flex justify-between items-center">
                      <span className="capitalize text-sm">{reason}</span>
                      <Badge variant="outline">{formatCurrency(cost)}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Add Waste Record Form */}
            <Card>
              <CardHeader>
                <CardTitle>Record Waste</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleWasteSubmit} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="itemName">Item Name</Label>
                      <Input
                        id="itemName"
                        value={wasteForm.itemName}
                        onChange={(e) => setWasteForm({...wasteForm, itemName: e.target.value})}
                        placeholder="e.g., Tomatoes"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="quantity">Quantity Wasted</Label>
                      <Input
                        id="quantity"
                        type="number"
                        step="0.1"
                        value={wasteForm.quantityWasted}
                        onChange={(e) => setWasteForm({...wasteForm, quantityWasted: e.target.value})}
                        placeholder="e.g., 2.5"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label htmlFor="unit">Unit</Label>
                      <Select value={wasteForm.unit} onValueChange={(value) => setWasteForm({...wasteForm, unit: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="kg">Kg</SelectItem>
                          <SelectItem value="pcs">Pieces</SelectItem>
                          <SelectItem value="liters">Liters</SelectItem>
                          <SelectItem value="packets">Packets</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="reason">Reason</Label>
                      <Select value={wasteForm.reason} onValueChange={(value) => setWasteForm({...wasteForm, reason: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="expired">Expired</SelectItem>
                          <SelectItem value="spoiled">Spoiled</SelectItem>
                          <SelectItem value="overcooked">Overcooked</SelectItem>
                          <SelectItem value="damaged">Damaged</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="cost">Cost Loss (₹)</Label>
                      <Input
                        id="cost"
                        type="number"
                        step="0.01"
                        value={wasteForm.costLoss}
                        onChange={(e) => setWasteForm({...wasteForm, costLoss: e.target.value})}
                        placeholder="e.g., 50.00"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit" disabled={createWasteMutation.isPending} className="w-full">
                    {createWasteMutation.isPending ? "Recording..." : "Record Waste"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Menu Analytics Tab */}
          <TabsContent value="menu" className="space-y-4">
            {menuRecommendations && (
              <>
                {/* Promote Items */}
                {menuRecommendations.promote?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-success" />
                        Promote These Items
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {menuRecommendations.promote.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center p-2 bg-success/5 rounded">
                          <span className="font-medium">{item.name}</span>
                          <Badge className="bg-success/10 text-success">High Profit</Badge>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Optimize Items */}
                {menuRecommendations.optimize?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-warning" />
                        Optimize These Items
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {menuRecommendations.optimize.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center p-2 bg-warning/5 rounded">
                          <span className="font-medium">{item.name}</span>
                          <Badge variant="outline" className="text-warning">Low Margin</Badge>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Remove Items */}
                {menuRecommendations.remove?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-destructive" />
                        Consider Removing
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {menuRecommendations.remove.map((item: any) => (
                        <div key={item.id} className="flex justify-between items-center p-2 bg-destructive/5 rounded">
                          <span className="font-medium">{item.name}</span>
                          <Badge variant="destructive">Low Sales</Badge>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          {/* Sales Pattern Analysis Tab */}
          <TabsContent value="sales" className="space-y-4">
            {salesAnalysis && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Peak Hours
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {salesAnalysis.peakHours.map((hour: number) => (
                        <Badge key={hour} className="bg-primary/10 text-primary">
                          {hour}:00 - {hour + 1}:00
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4" />
                      Best Days
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {salesAnalysis.bestDays.map((day: string) => (
                        <Badge key={day} variant="outline">
                          {day}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      Predictions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Next Week Sales:</span>
                      <span className="font-bold">{formatCurrency(salesAnalysis.predictions.nextWeekSales)}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {salesAnalysis.predictions.suggestedInventory}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Voice Commands Tab */}
          <TabsContent value="voice" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="h-4 w-4" />
                  Smart Voice Commands
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-600 space-y-2">
                  <p><strong>Try saying:</strong></p>
                  <ul className="space-y-1">
                    <li>• "I sold 5 tea for 40 rupees"</li>
                    <li>• "2 kg tomatoes got spoiled, cost 80 rupees"</li>
                    <li>• "What are my stats today?"</li>
                    <li>• "Show me waste analytics"</li>
                  </ul>
                </div>
                <Badge className="bg-primary/10 text-primary">
                  Enhanced AI processing now available!
                </Badge>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <BottomNavigation currentPath="/smart-analytics" />
    </div>
  );
}