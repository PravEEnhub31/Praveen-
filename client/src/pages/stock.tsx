import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BottomNavigation from "@/components/bottom-navigation";
import { ArrowLeft, Plus, Package, AlertTriangle, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Stock() {
  const [, setLocation] = useLocation();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    itemName: "",
    quantity: "",
    unit: "kg",
    costPrice: "",
    threshold: "10",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inventory = [], isLoading } = useQuery({
    queryKey: ["/api/inventory/1"],
  });

  const addItemMutation = useMutation({
    mutationFn: async (itemData: any) => {
      const response = await apiRequest("POST", "/api/inventory", itemData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Item Added! 📦",
        description: "New item has been added to inventory.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory/1"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/1"] });
      setShowAddForm(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Add Failed",
        description: "Could not add item to inventory.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setNewItem({
      itemName: "",
      quantity: "",
      unit: "kg",
      costPrice: "",
      threshold: "10",
    });
  };

  const handleAddItem = () => {
    if (!newItem.itemName || !newItem.quantity || !newItem.costPrice) {
      toast({
        title: "Incomplete Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const itemData = {
      userId: 1,
      itemName: newItem.itemName,
      quantity: parseFloat(newItem.quantity),
      unit: newItem.unit,
      costPrice: parseFloat(newItem.costPrice),
      threshold: parseFloat(newItem.threshold),
    };

    addItemMutation.mutate(itemData);
  };

  const getStockStatus = (quantity: number, threshold: number) => {
    if (quantity <= 0) return { status: "Out of Stock", color: "destructive", icon: "🔴" };
    if (quantity <= threshold) return { status: "Low Stock", color: "warning", color2: "text-warning", icon: "⚠️" };
    return { status: "In Stock", color: "success", color2: "text-success", icon: "✅" };
  };

  const calculateTotalValue = () => {
    return Array.isArray(inventory) ? (inventory as any[]).reduce((total: number, item: any) => total + (item.quantity * item.costPrice), 0) : 0;
  };

  const getLowStockItems = () => {
    return Array.isArray(inventory) ? (inventory as any[]).filter((item: any) => item.quantity <= item.threshold) : [];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto mb-4 text-gray-400 animate-pulse" />
          <p className="text-gray-600">Loading inventory...</p>
        </div>
      </div>
    );
  }

  const lowStockItems = getLowStockItems();
  const totalValue = calculateTotalValue();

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
              <h1 className="text-xl font-bold text-black">📦 Stock Management</h1>
              <p className="text-sm opacity-80">Track your inventory</p>
            </div>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-primary/10 hover:bg-primary/20 text-black"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Stock Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">📦</div>
              <p className="text-2xl font-bold text-primary">{Array.isArray(inventory) ? inventory.length : 0}</p>
              <p className="text-sm text-gray-600">Total Items</p>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">💰</div>
              <p className="text-2xl font-bold text-success">₹{totalValue.toLocaleString()}</p>
              <p className="text-sm text-gray-600">Total Value</p>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg">
            <CardContent className="p-4 text-center">
              <div className="text-2xl mb-2">⚠️</div>
              <p className="text-2xl font-bold text-warning">{lowStockItems.length}</p>
              <p className="text-sm text-gray-600">Low Stock Alerts</p>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alerts */}
        {lowStockItems.length > 0 && (
          <Card className="shadow-lg bg-warning/5 border-warning/20">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <AlertTriangle className="h-5 w-5 text-warning" />
                <h3 className="font-bold text-warning">Low Stock Alerts</h3>
              </div>
              <div className="space-y-2">
                {lowStockItems.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center p-2 bg-white rounded">
                    <span className="font-medium">{item.itemName}</span>
                    <span className="text-warning text-sm">
                      {item.quantity} {item.unit} remaining
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Add Item Form */}
        {showAddForm && (
          <Card className="shadow-lg border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">➕ Add New Item</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </Button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="itemName">Item Name</Label>
                  <Input
                    id="itemName"
                    value={newItem.itemName}
                    onChange={(e) => setNewItem({...newItem, itemName: e.target.value})}
                    placeholder="e.g., Sugar"
                  />
                </div>
                
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                    placeholder="5"
                  />
                </div>
                
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <select
                    id="unit"
                    value={newItem.unit}
                    onChange={(e) => setNewItem({...newItem, unit: e.target.value})}
                    className="w-full h-10 px-3 border border-gray-200 rounded-md bg-white"
                  >
                    <option value="kg">Kilograms</option>
                    <option value="gm">Grams</option>
                    <option value="ltr">Liters</option>
                    <option value="ml">Milliliters</option>
                    <option value="pcs">Pieces</option>
                    <option value="packets">Packets</option>
                  </select>
                </div>
                
                <div>
                  <Label htmlFor="costPrice">Cost Price (₹)</Label>
                  <Input
                    id="costPrice"
                    type="number"
                    value={newItem.costPrice}
                    onChange={(e) => setNewItem({...newItem, costPrice: e.target.value})}
                    placeholder="45"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <Label htmlFor="threshold">Low Stock Threshold</Label>
                  <Input
                    id="threshold"
                    type="number"
                    value={newItem.threshold}
                    onChange={(e) => setNewItem({...newItem, threshold: e.target.value})}
                    placeholder="10"
                  />
                </div>
              </div>
              
              <Button
                onClick={handleAddItem}
                disabled={addItemMutation.isPending}
                className="w-full mt-4"
              >
                {addItemMutation.isPending ? "Adding..." : "Add to Inventory"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Inventory List */}
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">📋 Current Inventory</h3>
            
            {!Array.isArray(inventory) || inventory.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500 mb-4">No items in inventory</p>
                <Button onClick={() => setShowAddForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Item
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {(inventory as any[]).map((item: any) => {
                  const stockStatus = getStockStatus(item.quantity, item.threshold);
                  
                  return (
                    <div key={item.id} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800">{item.itemName}</h4>
                          <p className="text-sm text-gray-600">
                            ₹{item.costPrice} per {item.unit}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-bold text-lg">
                              {item.quantity} {item.unit}
                            </span>
                            <Badge 
                              variant={stockStatus.color === 'destructive' ? 'destructive' : 'secondary'}
                              className={stockStatus.color2}
                            >
                              {stockStatus.icon} {stockStatus.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500">
                            Value: ₹{(item.quantity * item.costPrice).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>Alert when below {item.threshold} {item.unit}</span>
                        <span>
                          Updated {new Date(item.updatedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card 
            className="shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => setLocation("/bill-snap")}
          >
            <CardContent className="p-4 text-center">
              <div className="text-3xl mb-2">📸</div>
              <h4 className="font-semibold mb-1">Bill Snap AI</h4>
              <p className="text-sm text-gray-600">Auto-add items from bills</p>
            </CardContent>
          </Card>
          
          <Card 
            className="shadow-lg cursor-pointer hover:shadow-xl transition-shadow"
            onClick={() => setLocation("/recipe-costing")}
          >
            <CardContent className="p-4 text-center">
              <div className="text-3xl mb-2">🍱</div>
              <h4 className="font-semibold mb-1">Recipe Costing</h4>
              <p className="text-sm text-gray-600">Use inventory for recipes</p>
            </CardContent>
          </Card>
        </div>
      </main>

      <BottomNavigation currentPath="/stock" />
    </div>
  );
}
