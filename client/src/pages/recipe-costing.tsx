import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BottomNavigation from "@/components/bottom-navigation";
import { ArrowLeft, Plus, Trash2, Calculator, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  costPerUnit: number;
  totalCost: number;
}

export default function RecipeCosting() {
  const [, setLocation] = useLocation();
  const [recipeName, setRecipeName] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [newIngredient, setNewIngredient] = useState({
    name: "",
    quantity: "",
    unit: "pcs",
    costPerUnit: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: recipes = [] } = useQuery({
    queryKey: ["/api/recipes/1"],
  });

  const { data: inventory = [] } = useQuery({
    queryKey: ["/api/inventory/1"],
  });

  const saveRecipeMutation = useMutation({
    mutationFn: async (recipeData: any) => {
      const response = await apiRequest("POST", "/api/recipes", recipeData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Recipe Saved! 🍱",
        description: "Your recipe has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/recipes/1"] });
      resetForm();
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Could not save the recipe. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addIngredient = () => {
    if (!newIngredient.name || !newIngredient.quantity || !newIngredient.costPerUnit) {
      toast({
        title: "Incomplete Information",
        description: "Please fill in all ingredient details.",
        variant: "destructive",
      });
      return;
    }

    const quantity = parseFloat(newIngredient.quantity);
    const costPerUnit = parseFloat(newIngredient.costPerUnit);
    const totalCost = quantity * costPerUnit;

    const ingredient: Ingredient = {
      id: Date.now().toString(),
      name: newIngredient.name,
      quantity,
      unit: newIngredient.unit,
      costPerUnit,
      totalCost,
    };

    setIngredients([...ingredients, ingredient]);
    setNewIngredient({ name: "", quantity: "", unit: "pcs", costPerUnit: "" });
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter(ing => ing.id !== id));
  };

  const totalCost = ingredients.reduce((sum, ing) => sum + ing.totalCost, 0);
  const profit = parseFloat(sellingPrice) - totalCost;
  const profitMargin = sellingPrice ? ((profit / parseFloat(sellingPrice)) * 100) : 0;

  const saveRecipe = () => {
    if (!recipeName || !sellingPrice || ingredients.length === 0) {
      toast({
        title: "Incomplete Recipe",
        description: "Please fill in recipe name, selling price, and at least one ingredient.",
        variant: "destructive",
      });
      return;
    }

    const recipeData = {
      userId: 1,
      name: recipeName,
      sellingPrice: parseFloat(sellingPrice),
      ingredients: JSON.stringify(ingredients),
      totalCost,
      profit,
    };

    saveRecipeMutation.mutate(recipeData);
  };

  const resetForm = () => {
    setRecipeName("");
    setSellingPrice("");
    setIngredients([]);
    setNewIngredient({ name: "", quantity: "", unit: "pcs", costPerUnit: "" });
  };

  const loadFromInventory = (item: any) => {
    setNewIngredient({
      ...newIngredient,
      name: item.itemName,
      unit: item.unit,
      costPerUnit: item.costPrice.toString(),
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="gradient-bg text-black p-4 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            className="text-black hover:bg-black/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-black">🍱 Recipe Costing</h1>
            <p className="text-sm opacity-80">Calculate profit per dish</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Recipe Form */}
        <Card className="shadow-lg">
          <CardContent className="p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-800">📝 New Recipe</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="recipeName">Recipe Name</Label>
                <Input
                  id="recipeName"
                  value={recipeName}
                  onChange={(e) => setRecipeName(e.target.value)}
                  placeholder="e.g., Masala Chai"
                />
              </div>
              <div>
                <Label htmlFor="sellingPrice">Selling Price (₹)</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  placeholder="10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Add Ingredients */}
        <Card className="shadow-lg">
          <CardContent className="p-6 space-y-4">
            <h3 className="font-bold text-gray-800">🥄 Add Ingredients</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <Label htmlFor="ingredientName">Ingredient</Label>
                <Input
                  id="ingredientName"
                  value={newIngredient.name}
                  onChange={(e) => setNewIngredient({...newIngredient, name: e.target.value})}
                  placeholder="Sugar"
                />
              </div>
              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={newIngredient.quantity}
                  onChange={(e) => setNewIngredient({...newIngredient, quantity: e.target.value})}
                  placeholder="50"
                />
              </div>
              <div>
                <Label htmlFor="unit">Unit</Label>
                <select
                  id="unit"
                  value={newIngredient.unit}
                  onChange={(e) => setNewIngredient({...newIngredient, unit: e.target.value})}
                  className="w-full h-10 px-3 border border-gray-200 rounded-md bg-white"
                >
                  <option value="gm">grams</option>
                  <option value="kg">kg</option>
                  <option value="ml">ml</option>
                  <option value="ltr">liters</option>
                  <option value="pcs">pieces</option>
                  <option value="cups">cups</option>
                </select>
              </div>
              <div>
                <Label htmlFor="costPerUnit">Cost per unit (₹)</Label>
                <Input
                  id="costPerUnit"
                  type="number"
                  value={newIngredient.costPerUnit}
                  onChange={(e) => setNewIngredient({...newIngredient, costPerUnit: e.target.value})}
                  placeholder="1.5"
                />
              </div>
            </div>
            
            <Button onClick={addIngredient} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Ingredient
            </Button>

            {/* Quick Add from Inventory */}
            {Array.isArray(inventory) && inventory.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">🏪 Quick add from inventory:</p>
                <div className="flex flex-wrap gap-2">
                  {(inventory as any[]).slice(0, 6).map((item: any) => (
                    <Button
                      key={item.id}
                      variant="outline"
                      size="sm"
                      onClick={() => loadFromInventory(item)}
                      className="text-xs"
                    >
                      {item.itemName}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Ingredients List */}
        {ingredients.length > 0 && (
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-800 mb-4">📋 Recipe Ingredients</h3>
              <div className="space-y-2">
                {ingredients.map((ingredient) => (
                  <div key={ingredient.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{ingredient.name}</p>
                      <p className="text-sm text-gray-600">
                        {ingredient.quantity} {ingredient.unit} × ₹{ingredient.costPerUnit}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold">₹{ingredient.totalCost.toFixed(2)}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeIngredient(ingredient.id)}
                        className="text-warning hover:text-warning/90"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cost Calculation */}
        {(ingredients.length > 0 || sellingPrice) && (
          <Card className="shadow-lg bg-gradient-to-r from-primary/5 to-secondary/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800">💰 Cost Analysis</h3>
                <Calculator className="h-5 w-5 text-primary" />
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Cost:</span>
                  <span className="font-semibold">₹{totalCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Selling Price:</span>
                  <span className="font-semibold">₹{sellingPrice || "0"}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between">
                  <span className="text-gray-600">Profit per unit:</span>
                  <span className={`font-bold text-lg ${profit >= 0 ? 'text-success' : 'text-warning'}`}>
                    ₹{profit.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Profit Margin:</span>
                  <span className={`font-semibold ${profitMargin >= 20 ? 'text-success' : profitMargin >= 10 ? 'text-accent' : 'text-warning'}`}>
                    {profitMargin.toFixed(1)}%
                  </span>
                </div>
                
                {profitMargin > 0 && (
                  <div className="mt-4 p-3 bg-white rounded-lg">
                    <p className="text-sm font-medium">
                      {profitMargin >= 30 ? "🎉 Excellent profit margin!" :
                       profitMargin >= 20 ? "👍 Good profit margin" :
                       profitMargin >= 10 ? "⚠️ Low profit margin" :
                       "🔴 Very low profit margin"}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Button */}
        {ingredients.length > 0 && recipeName && sellingPrice && (
          <Button
            onClick={saveRecipe}
            disabled={saveRecipeMutation.isPending}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {saveRecipeMutation.isPending ? "Saving..." : "Save Recipe"}
          </Button>
        )}

        {/* Existing Recipes */}
        {Array.isArray(recipes) && recipes.length > 0 && (
          <Card className="shadow-lg">
            <CardContent className="p-6">
              <h3 className="font-bold text-gray-800 mb-4">📚 Your Recipes</h3>
              <div className="space-y-3">
                {(recipes as any[]).map((recipe: any) => (
                  <div key={recipe.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium">{recipe.name}</h4>
                      <div className="text-right">
                        <p className="text-success font-semibold">₹{recipe.profit.toFixed(2)}</p>
                        <p className="text-xs text-gray-500">profit</p>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Cost: ₹{recipe.totalCost.toFixed(2)}</span>
                      <span>Price: ₹{recipe.sellingPrice.toFixed(2)}</span>
                      <span>{((recipe.profit / recipe.sellingPrice) * 100).toFixed(1)}% margin</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <BottomNavigation currentPath="/recipe-costing" />
    </div>
  );
}
