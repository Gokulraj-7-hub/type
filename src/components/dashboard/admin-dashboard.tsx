
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { Building, Users, Percent } from 'lucide-react';
import { Button } from '../ui/button';
import dynamic from 'next/dynamic';
import { ChartCardSkeleton } from '../shared/chart-card';
import { useApp } from '@/hooks/use-app';

const DistrictAttendanceChart = dynamic(() => import('./charts/district-attendance-chart').then(mod => mod.DistrictAttendanceChart), { ssr: false, loading: () => <ChartCardSkeleton /> });


export function AdminDashboard() {
  const { t } = useTranslation();
  const { students } = useApp();

  const stats = [
    { label: t('totalSchools'), value: '1,250', icon: Building },
    { label: t('totalStudents'), value: students.length.toLocaleString(), icon: Users },
    { label: 'Overall Attendance', value: '88.5%', icon: Percent },
  ];

  return (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl">{t('adminDashboard')}</CardTitle>
                <CardDescription>{t('aggregatedStatistics')}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4 md:grid-cols-3">
                {stats.map((stat) => (
                    <Card key={stat.label}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
                        <stat.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                    </CardContent>
                    </Card>
                ))}
                </div>
            </CardContent>
        </Card>

      <DistrictAttendanceChart />
      
      <Card>
        <CardHeader>
          <CardTitle>{t('downloadReports')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Button>{t('downloadReports')}</Button>
        </CardContent>
      </Card>

    </div>
  );
}
