
'use client';

import type { UserRole } from '@/lib/types';
import { createContext, useState, useMemo, type ReactNode } from 'react';

type Language = 'en' | 'pa';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (language: Language) => void;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>('teacher');
  const [language, setLanguage] = useState<Language>('en');

  const contextValue = useMemo(
    () => ({
      role,
      setRole,
      language,
      setLanguage,
    }),
    [role, language]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}
