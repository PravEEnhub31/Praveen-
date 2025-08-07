import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/language";
import { 
  Home, 
  Package, 
  BarChart3, 
  Brain, 
  User,
  Gamepad2
} from "lucide-react";

interface BottomNavigationProps {
  currentPath: string;
}

export default function BottomNavigation({ currentPath }: BottomNavigationProps) {
  const [, setLocation] = useLocation();
  const { getText } = useLanguage();

  const navItems = [
    { path: "/", icon: Home, label: getText("dashboard") },
    { path: "/stock", icon: Package, label: getText("stock") },
    { path: "/games", icon: Gamepad2, label: getText("games") },
    { path: "/smart-analytics", icon: Brain, label: getText("smartAI") },
    { path: "/profile", icon: User, label: getText("profile") },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-around py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            
            return (
              <Button
                key={item.path}
                variant="ghost"
                className={`flex flex-col items-center py-2 px-3 h-auto ${
                  isActive 
                    ? 'text-primary' 
                    : 'text-gray-600 hover:text-primary'
                }`}
                onClick={() => setLocation(item.path)}
              >
                <div className="relative">
                  <Icon className="h-6 w-6 mb-1" />
                  {item.label === "Smart AI" && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full animate-pulse"></div>
                  )}
                </div>
                <span className="text-xs">{item.label}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
