
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { Calendar, Users, UserCheck, UserX } from 'lucide-react';
import Link from 'next/link';
import { GenerateInsights } from './generate-insights';
import { useApp } from '@/hooks/use-app';

export function TeacherDashboard() {
  const { t } = useTranslation();
  const [today, setToday] = useState('');
  const { students } = useApp();

  useEffect(() => {
    setToday(new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }));
  }, []);

  const presentStudents = students.filter(s => s.status === 'present').length;
  const absentStudents = students.length - presentStudents;

  const stats = [
    {
      label: t('totalStudents'),
      value: students.length,
      icon: Users,
    },
    {
      label: t('presentToday'),
      value: presentStudents,
      icon: UserCheck,
      color: 'text-green-500',
    },
    {
      label: t('absentToday'),
      value: absentStudents,
      icon: UserX,
      color: 'text-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{t('dashboard')}</CardTitle>
          <CardDescription>
            {t('classInfo')}: Class 10-B
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4 p-10 text-center">
            <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-5 w-5" />
                <span>{today}</span>
            </div>
            <h2 className="text-3xl font-bold">
                Ready to take attendance?
            </h2>
            <Button size="lg" className="mt-4" asChild>
              <Link href="/dashboard/attendance">
                {t('startAttendance')}
              </Link>
            </Button>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-3">
            <h3 className="text-xl font-semibold mb-4">{t('quickStats')}</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat, index) => (
            <Card key={index} className="flex items-center p-4">
                <div className={`rounded-full bg-primary/10 p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
                </div>
                <div className="ml-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
                </div>
            </Card>
            ))}
            </div>
        </div>

        <div className="lg:col-span-3">
            <GenerateInsights />
        </div>
      </div>
    </div>
  );
}
