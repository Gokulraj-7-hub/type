'use client';

import type { UserRole, Student } from '@/lib/types';
import { createContext, useState, useMemo, type ReactNode } from 'react';
import { students as initialStudents } from '@/lib/data';

type Language = 'en' | 'pa';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  students: Student[];
  addStudent: (student: Student) => void;
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>('teacher');
  const [language, setLanguage] = useState<Language>('en');
  const [students, setStudents] = useState<Student[]>(initialStudents);

  const addStudent = (student: Student) => {
    setStudents(prevStudents => [...prevStudents, student]);
  }

  const contextValue = useMemo(
    () => ({
      role,
      setRole,
      language,
      setLanguage,
      students,
      addStudent,
      setStudents,
    }),
    [role, language, students]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}
