
'use client';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useApp } from '@/hooks/use-app';
import { useTranslation } from '@/hooks/use-translation';
import { ChartCard } from '@/components/shared/chart-card';
import { useMemo } from 'react';
import { subDays, format } from 'date-fns';

export function AttendanceTrendChart() {
    const { t } = useTranslation();
    const { students } = useApp();

    const attendanceTrend = useMemo(() => {
        // This is a mock calculation. In a real app, you'd fetch this data.
        const data = Array.from({ length: 7 }).map((_, i) => {
            const date = subDays(new Date(), 6 - i);
            const dayStr = format(date, 'EEE');
            
            // Simulate fluctuating attendance data based on student attendance percentage
            const totalAttendance = students.reduce((acc, student) => {
                // Fluctuate based on a "random" but deterministic factor from student ID
                const factor = (student.id.charCodeAt(0) % 20) - 10; // Fluctuation between -10 and 10
                const dayFluctuation = (new Date(date).getDate() % 15) - 7;
                let dailyAttendance = student.attendance + factor + dayFluctuation + i;
                
                // Clamp between a reasonable range
                dailyAttendance = Math.max(75, Math.min(100, dailyAttendance));

                return acc + dailyAttendance;
            }, 0);

            const averageAttendance = students.length > 0 ? totalAttendance / students.length : 90 + Math.sin(i) * 5;

            return {
                date: dayStr,
                attendance: parseFloat(averageAttendance.toFixed(1)),
            };
        });
        return data;
    }, [students]);

    return (
        <ChartCard title={t('attendanceTrends')}>
            <ResponsiveContainer width="100%" height={300}>
            <LineChart data={attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis unit="%" domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="hsl(var(--primary))" activeDot={{ r: 8 }} />
            </LineChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}
