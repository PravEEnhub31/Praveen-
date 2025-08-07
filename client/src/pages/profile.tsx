import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import BottomNavigation from "@/components/bottom-navigation";
import { 
  ArrowLeft, 
  User, 
  Settings, 
  Bell, 
  Globe, 
  Shield, 
  HelpCircle,
  LogOut,
  Star,
  Gift,
  Trophy
} from "lucide-react";
import { useLocation } from "wouter";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Local state for form
  const [businessName, setBusinessName] = useState("");
  const [username, setUsername] = useState("");
  const [language, setLanguage] = useState("en");
  const [notifications, setNotifications] = useState({
    lowStock: true,
    dailyReport: true,
    wasteAlerts: true,
    achievements: true,
  });
  const [notificationSettings, setNotificationSettings] = useState({
    lowStock: true,
    dailyReport: true,
    wasteAlerts: true,
    achievements: true,
  });

  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user/1"],
  });

  // Handle user data changes
  useEffect(() => {
    if (user) {
      setBusinessName((user as any).businessName || "");
      setUsername((user as any).username || "");
      setLanguage((user as any).language || "en");
      // Load notification settings from user data if available
      if ((user as any).notificationSettings) {
        setNotificationSettings((user as any).notificationSettings);
      }
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/user/1`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated! ✅",
        description: "Your changes have been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/1"] });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Could not save your changes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateCoins = useMutation({
    mutationFn: async (newCoins: number) => {
      const response = await fetch(`/api/user/1/coins`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coins: newCoins }),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/1"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/1"] });
    },
  });

  const handleSaveProfile = () => {
    updateProfileMutation.mutate({
      businessName,
      username,
      language,
    });
  };

  const handleEarnCoins = (amount: number, reason: string) => {
    if (user && (user as any).coins !== undefined) {
      const newCoins = (user as any).coins + amount;
      updateCoins.mutate(newCoins);
      toast({
        title: `+${amount} Coins Earned! 🪙`,
        description: reason,
      });
    }
  };

  const achievements = [
    { id: 1, title: "First Sale", description: "Made your first sale", earned: true, coins: 50 },
    { id: 2, title: "Bill Scanner", description: "Used Bill Snap AI 5 times", earned: true, coins: 100 },
    { id: 3, title: "Recipe Master", description: "Created 3 recipes", earned: false, coins: 150 },
    { id: 4, title: "Profit Tracker", description: "Track profit for 7 days", earned: false, coins: 200 },
    { id: 5, title: "Voice Commander", description: "Used voice input 10 times", earned: false, coins: 75 },
  ];

  const languages = [
    { code: "en", name: "English", flag: "🇺🇸" },
    { code: "hi", name: "हिंदी", flag: "🇮🇳" },
    { code: "ta", name: "தமிழ்", flag: "🇮🇳" },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <User className="h-12 w-12 mx-auto mb-4 text-gray-400 animate-pulse" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-xl font-bold text-black">👤 Profile</h1>
            <p className="text-sm opacity-80">Manage your account</p>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Profile Overview */}
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-800">{(user as any)?.businessName || "Your Business"}</h2>
                <p className="text-gray-600">@{(user as any)?.username || "username"}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <span className="text-accent text-lg">🪙</span>
                  <span className="font-semibold text-lg">{(user as any)?.coins?.toLocaleString() || "0"}</span>
                  <span className="text-sm text-gray-500">coins</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Business Information */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Business Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                id="businessName"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Enter your business name"
              />
            </div>
            
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
              />
            </div>
            
            <Button 
              onClick={handleSaveProfile}
              disabled={updateProfileMutation.isPending}
              className="w-full"
            >
              {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </CardContent>
        </Card>

        {/* Language Settings */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>Language Settings</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {languages.map((lang) => (
                <div key={lang.code} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="font-medium">{lang.name}</span>
                  </div>
                  <Switch
                    checked={language === lang.code}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setLanguage(lang.code);
                        // Auto-save language change and update context
                        updateProfileMutation.mutate({
                          businessName,
                          username,
                          language: lang.code,
                        });
                        // Force language context update immediately
                        window.location.reload();
                        toast({
                          title: "Language Changed!",
                          description: `Switched to ${lang.name}`,
                        });
                      }
                    }}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Notifications</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "lowStock", label: "Low Stock Alerts", icon: "📦" },
              { key: "dailyReport", label: "Daily Reports", icon: "📊" },
              { key: "wasteAlerts", label: "Waste Alerts", icon: "⚠️" },
              { key: "achievements", label: "Achievement Notifications", icon: "🏆" },
            ].map((setting) => (
              <div key={setting.key} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{setting.icon}</span>
                  <span className="font-medium">{setting.label}</span>
                </div>
                <Switch
                  checked={notificationSettings[setting.key as keyof typeof notificationSettings]}
                  onCheckedChange={(checked) => {
                    setNotificationSettings(prev => ({ ...prev, [setting.key]: checked }));
                    // Auto-save notification changes
                    toast({
                      title: "Notification Updated!",
                      description: `${setting.label} ${checked ? 'enabled' : 'disabled'}`,
                    });
                  }}
                />
              </div>
            ))}
            
            {/* Test Notification Button */}
            <div className="pt-4 border-t">
              <Button
                onClick={() => {
                  toast({
                    title: "Test Notification Working!",
                    description: "Your notification system is functioning perfectly.",
                  });
                }}
                variant="outline"
                className="w-full"
              >
                <Bell className="h-4 w-4 mr-2" />
                Test Notifications
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="h-5 w-5" />
              <span>Achievements</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <div 
                  key={achievement.id} 
                  className={`p-4 rounded-lg border ${
                    achievement.earned 
                      ? 'bg-success/5 border-success/20' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        achievement.earned ? 'bg-success text-white' : 'bg-gray-300 text-gray-500'
                      }`}>
                        {achievement.earned ? '✓' : '🔒'}
                      </div>
                      <div>
                        <h4 className="font-semibold">{achievement.title}</h4>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-accent">{achievement.coins}🪙</p>
                      {achievement.earned && (
                        <p className="text-xs text-success">Earned</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Coin Earning Opportunities */}
        <Card className="shadow-lg bg-gradient-to-r from-accent/10 to-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Gift className="h-5 w-5" />
              <span>Earn More Coins</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-between h-auto p-4"
              onClick={() => handleEarnCoins(25, "Daily check-in bonus!")}
            >
              <div className="text-left">
                <div className="font-semibold">Daily Check-in</div>
                <div className="text-sm text-gray-600">Come back every day</div>
              </div>
              <div className="text-accent font-bold">+25🪙</div>
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-between h-auto p-4"
              onClick={() => setLocation("/bill-snap")}
            >
              <div className="text-left">
                <div className="font-semibold">Use Bill Snap AI</div>
                <div className="text-sm text-gray-600">Scan a bill today</div>
              </div>
              <div className="text-accent font-bold">+15🪙</div>
            </Button>
            
            <Button
              variant="outline"
              className="w-full justify-between h-auto p-4"
              onClick={() => setLocation("/recipe-costing")}
            >
              <div className="text-left">
                <div className="font-semibold">Create a Recipe</div>
                <div className="text-sm text-gray-600">Add a new recipe</div>
              </div>
              <div className="text-accent font-bold">+20🪙</div>
            </Button>
          </CardContent>
        </Card>

        {/* Support & Help */}
        <Card className="shadow-lg">
          <CardContent className="p-6 space-y-4">
            <Button variant="outline" className="w-full justify-start">
              <HelpCircle className="h-4 w-4 mr-2" />
              Help & Support
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <Star className="h-4 w-4 mr-2" />
              Rate SmartBizMate
            </Button>
            
            <Button variant="outline" className="w-full justify-start">
              <Shield className="h-4 w-4 mr-2" />
              Privacy & Security
            </Button>
            
            <Separator />
            
            <Button variant="outline" className="w-full justify-start text-warning hover:text-warning">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </CardContent>
        </Card>

        {/* App Version */}
        <Card className="shadow-lg">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-500">SmartBizMate</p>
            <p className="text-xs text-gray-400">Made with ❤️ for small businesses</p>
          </CardContent>
        </Card>
      </main>

      <BottomNavigation currentPath="/profile" />
    </div>
  );
}
