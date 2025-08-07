import { createContext, useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

interface LanguageContextType {
  currentLanguage: string;
  setLanguage: (lang: string) => void;
  getText: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  currentLanguage: "en",
  setLanguage: () => {},
  getText: (key: string) => key,
});

// Simple translations for demonstration
const translations = {
  en: {
    dashboard: "Dashboard",
    stock: "Stock", 
    reports: "Reports",
    profile: "Profile",
    games: "Games",
    smartAI: "Smart AI",
    businessHealth: "Business Health",
    todayProfit: "Today's Profit",
    greeting: "Good",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    stock: "स्टॉक",
    reports: "रिपोर्ट्स", 
    profile: "प्रोफाइल",
    games: "गेम्स",
    smartAI: "स्मार्ट AI",
    businessHealth: "व्यापार स्वास्थ्य",
    todayProfit: "आज का मुनाफा",
    greeting: "नमस्ते",
    morning: "सुबह",
    afternoon: "दोपहर",
    evening: "शाम",
  },
  ta: {
    dashboard: "முகப்பு",
    stock: "பங்கு",
    reports: "அறிக்கைகள்",
    profile: "சுயவிவரம்", 
    games: "விளையாட்டுகள்",
    smartAI: "ஸ்மார்ட் AI",
    businessHealth: "வணிக ஆரோக்கியம்",
    todayProfit: "இன்றைய லாபம்",
    greeting: "வணக்கம்",
    morning: "காலை",
    afternoon: "மதியம்", 
    evening: "மாலை",
  }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState("en");

  // Get user language preference from API
  const { data: user } = useQuery({
    queryKey: ["/api/user/1"],
  });

  useEffect(() => {
    if (user && (user as any).language) {
      setCurrentLanguage((user as any).language);
    }
  }, [user]);

  const getText = (key: string): string => {
    const langTranslations = translations[currentLanguage as keyof typeof translations] || translations.en;
    return langTranslations[key as keyof typeof langTranslations] || key;
  };

  const setLanguage = (lang: string) => {
    setCurrentLanguage(lang);
    // Force re-render by triggering the language change immediately
    window.dispatchEvent(new CustomEvent('languageChange', { detail: lang }));
  };

  return (
    <LanguageContext.Provider value={{ currentLanguage, setLanguage, getText }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);