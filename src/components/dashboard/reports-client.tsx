'use client';

import { useApp } from '@/hooks/use-app';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { students, attendanceTrend, districtAttendance } from '@/lib/data';
import { useTranslation } from '@/hooks/use-translation';
import { Download } from 'lucide-react';
import { GenerateInsights } from './generate-insights';

function TeacherReports() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('filterBy')}</CardTitle>
          <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-3">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t('date')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="this-week">This Week</SelectItem>
                <SelectItem value="this-month">This Month</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t('class')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10a">Class 10-A</SelectItem>
                <SelectItem value="10b">Class 10-B</SelectItem>
              </SelectContent>
            </Select>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder={t('student')} />
              </SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('attendanceTrends')}</CardTitle>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Student Attendance Details</CardTitle>
          <div className="flex justify-between items-center">
             <CardDescription>Detailed attendance records for each student.</CardDescription>
             <div className="flex gap-2">
              <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" />{t('exportCSV')}</Button>
              <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" />{t('exportExcel')}</Button>
             </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('studentName')}</TableHead>
                <TableHead>{t('attendancePercentage')}</TableHead>
                <TableHead>{t('lastSeen')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.attendance}%</TableCell>
                  <TableCell>{student.lastSeen}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <GenerateInsights />
    </div>
  );
}

function AdminReports() {
    const { t } = useTranslation();
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('filterBy')}</CardTitle>
            <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="District" />
                </SelectTrigger>
                <SelectContent>
                  {districtAttendance.map(d => <SelectItem key={d.district} value={d.district}>{d.district}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="School" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="school-1">Govt. Senior Secondary School</SelectItem>
                  <SelectItem value="school-2">Public Model School</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
        </Card>
  
        <Card>
          <CardHeader>
            <CardTitle>{t('attendanceByDistrict')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={districtAttendance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="district" angle={-45} textAnchor="end" height={80} interval={0} />
                <YAxis unit="%" />
                <Tooltip />
                <Legend />
                <Bar dataKey="attendance" name="Attendance %" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
        <CardHeader>
          <CardTitle>Download Aggregated Reports</CardTitle>
          <div className="flex justify-between items-center">
             <CardDescription>Export aggregated attendance data for all schools and districts.</CardDescription>
             <div className="flex gap-2">
              <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" />{t('exportCSV')}</Button>
              <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" />{t('exportExcel')}</Button>
             </div>
          </div>
        </CardHeader>
        </Card>
  
        <GenerateInsights />
      </div>
    );
  }

export function ReportsClient() {
  const { role } = useApp();

  return role === 'teacher' ? <TeacherReports /> : <AdminReports />;
}
