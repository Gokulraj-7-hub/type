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
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { districtAttendance } from '@/lib/data';
import { Button } from '../ui/button';

export function AdminDashboard() {
  const { t } = useTranslation();

  const stats = [
    { label: t('totalSchools'), value: '1,250', icon: Building },
    { label: t('totalStudents'), value: '8,50,000', icon: Users },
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

      <Card>
        <CardHeader>
          <CardTitle>{t('attendanceByDistrict')}</CardTitle>
          <CardDescription>
            Comparison of attendance percentages across various districts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={districtAttendance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="district" angle={-45} textAnchor="end" height={80} interval={0} />
              <YAxis unit="%" />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)',
                }}
              />
              <Legend />
              <Bar dataKey="attendance" name="Attendance %" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
      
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
