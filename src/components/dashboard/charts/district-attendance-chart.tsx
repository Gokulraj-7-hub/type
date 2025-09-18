
'use client';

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
import { useTranslation } from '@/hooks/use-translation';
import { ChartCard } from '@/components/shared/chart-card';

export function DistrictAttendanceChart() {
    const { t } = useTranslation();
    return (
        <ChartCard 
            title={t('attendanceByDistrict')}
            description="Comparison of attendance percentages across various districts."
        >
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
        </ChartCard>
    )
}
