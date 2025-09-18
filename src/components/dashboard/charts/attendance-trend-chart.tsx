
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
import { attendanceTrend } from '@/lib/data';
import { useTranslation } from '@/hooks/use-translation';
import { ChartCard } from '@/components/shared/chart-card';

export function AttendanceTrendChart() {
    const { t } = useTranslation();
    return (
        <ChartCard title={t('attendanceTrends')}>
            <ResponsiveContainer width="100%" height={300}>
            <LineChart data={attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis unit="%" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="attendance" name="Attendance %" stroke="hsl(var(--primary))" />
            </LineChart>
            </ResponsiveContainer>
        </ChartCard>
    )
}
