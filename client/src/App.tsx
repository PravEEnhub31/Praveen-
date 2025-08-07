import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "./lib/language";
import { useAuth } from "@/hooks/useAuth";
import Dashboard from "@/pages/dashboard";
import BillSnap from "@/pages/bill-snap";
import RecipeCosting from "@/pages/recipe-costing";
import Stock from "@/pages/stock";
import Reports from "@/pages/reports";
import Profile from "@/pages/profile";
import SmartAnalytics from "@/pages/smart-analytics";
import Games from "@/pages/games";
import AdminPanel from "@/pages/admin";


import NotFound from "@/pages/not-found";
import { useEffect } from "react";

function Router() {

  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/bill-snap" component={BillSnap} />
      <Route path="/recipe-costing" component={RecipeCosting} />
      <Route path="/stock" component={Stock} />
      <Route path="/reports" component={Reports} />
      <Route path="/smart-analytics" component={SmartAnalytics} />
      <Route path="/games" component={Games} />
      <Route path="/profile" component={Profile} />
      <Route path="/admin" component={AdminPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Add unique background effects to body
  useEffect(() => {
    document.body.classList.add('unique-bg');
    
    // Create morphing background element
    const morphingBg = document.createElement('div');
    morphingBg.className = 'morphing-background';
    document.body.appendChild(morphingBg);

    // Create particle overlay
    const particleOverlay = document.createElement('div');
    particleOverlay.className = 'particle-overlay';
    document.body.appendChild(particleOverlay);

    return () => {
      document.body.classList.remove('unique-bg');
      const morphing = document.querySelector('.morphing-background');
      const particle = document.querySelector('.particle-overlay');
      if (morphing) morphing.remove();
      if (particle) particle.remove();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
