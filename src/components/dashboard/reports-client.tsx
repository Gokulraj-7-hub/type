'use client';

import { useApp } from '@/hooks/use-app';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { students, districtAttendance } from '@/lib/data';
import { useTranslation } from '@/hooks/use-translation';
import { Download } from 'lucide-react';
import { GenerateInsights } from './generate-insights';
import dynamic from 'next/dynamic';
import { ChartCardSkeleton } from '../shared/chart-card';
import { downloadCSV } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const AttendanceTrendChart = dynamic(() => import('./charts/attendance-trend-chart').then(mod => mod.AttendanceTrendChart), { ssr: false, loading: () => <ChartCardSkeleton /> });
const DistrictAttendanceChart = dynamic(() => import('./charts/district-attendance-chart').then(mod => mod.DistrictAttendanceChart), { ssr: false, loading: () => <ChartCardSkeleton /> });


function TeacherReports() {
  const { t } = useTranslation();
  const { toast } = useToast();

  const handleExportCSV = () => {
    downloadCSV(students, 'student-attendance');
    toast({ title: 'Export Successful', description: 'Student attendance data has been exported as CSV.' });
  };

  const handleExportExcel = () => {
    // This is a placeholder. You would need a library like 'xlsx' to implement this.
    toast({ title: 'Coming Soon', description: 'Excel export functionality is not yet available.' });
  }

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

      <AttendanceTrendChart />

      <Card>
        <CardHeader>
          <CardTitle>Student Attendance Details</CardTitle>
          <div className="flex justify-between items-center">
             <CardDescription>Detailed attendance records for each student.</CardDescription>
             <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="mr-2 h-4 w-4" />{t('exportCSV')}</Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel}><Download className="mr-2 h-4 w-4" />{t('exportExcel')}</Button>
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
    const { toast } = useToast();
    
    const handleExportCSV = () => {
        downloadCSV(districtAttendance, 'district-attendance');
        toast({ title: 'Export Successful', description: 'District attendance data has been exported as CSV.' });
    };

    const handleExportExcel = () => {
        // This is a placeholder. You would need a library like 'xlsx' to implement this.
        toast({ title: 'Coming Soon', description: 'Excel export functionality is not yet available.' });
    }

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
  
        <DistrictAttendanceChart />

        <Card>
        <CardHeader>
          <CardTitle>Download Aggregated Reports</CardTitle>
          <div className="flex justify-between items-center">
             <CardDescription>Export aggregated attendance data for all schools and districts.</CardDescription>
             <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleExportCSV}><Download className="mr-2 h-4 w-4" />{t('exportCSV')}</Button>
              <Button variant="outline" size="sm" onClick={handleExportExcel}><Download className="mr-2 h-4 w-4" />{t('exportExcel')}</Button>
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
