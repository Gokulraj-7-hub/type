'use client';

import { Button } from '@/components/ui/button';
import { useApp } from '@/hooks/use-app';
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage } = useApp();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'pa' : 'en');
  };

  return (
    <Button variant="outline" size="icon" onClick={toggleLanguage}>
      <Languages className="h-4 w-4" />
      <span className="sr-only">Toggle language</span>
    </Button>
  );
}
