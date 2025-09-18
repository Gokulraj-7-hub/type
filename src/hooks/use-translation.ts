
'use client';

import { useEffect, useState } from 'react';
import { useApp } from './use-app';

export const useTranslation = () => {
  const { language } = useApp();
  const [translations, setTranslations] = useState({});

  useEffect(() => {
    const loadTranslations = async () => {
      try {
        const langModule = await import(`@/locales/${language}.json`);
        setTranslations(langModule.default);
      } catch (error) {
        console.error(`Could not load translations for language: ${language}`, error);
        const fallbackModule = await import(`@/locales/en.json`);
        setTranslations(fallbackModule.default);
      }
    };
    loadTranslations();
  }, [language]);

  const t = (key: string): string => {
    return (translations as Record<string, string>)[key] || key;
  };

  return { t, lang: language };
};
