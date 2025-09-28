
'use client';

import * as React from 'react';
import type { UserRole, Student } from '@/lib/types';
import { createContext, useState, useMemo, type ReactNode, useEffect } from 'react';
import { getStudents as fetchStudents } from '@/services/student-service';

type Language = 'en' | 'pa';

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  students: Student[];
  addStudent: (student: Student) => void;
  updateStudent: (id: string, updatedStudent: Partial<Student>) => void;
  removeStudent: (id: string) => void;
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  isLoading: boolean;
  refreshStudents: (filters?: { class?: string; section?: string }) => Promise<void>;
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>('teacher');
  const [language, setLanguage] = useState<Language>('en');
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshStudents = async (filters?: { class?: string; section?: string }) => {
    setIsLoading(true);
    try {
      const fetchedStudents = await fetchStudents(filters);
      setStudents(fetchedStudents);
    } catch (error) {
      console.error("Failed to load students:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshStudents();
  }, []);

  const addStudent = (student: Student) => {
    setStudents(prevStudents => [...prevStudents, student]);
  }

  const updateStudent = (id: string, updatedStudent: Partial<Student>) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, ...updatedStudent } : s));
  };

  const removeStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  }

  const contextValue = useMemo(
    () => ({
      role,
      setRole,
      language,
      setLanguage,
      students,
      addStudent,
      updateStudent,
      removeStudent,
      setStudents,
      isLoading,
      refreshStudents
    }),
    [role, language, students, isLoading]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}
