'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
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
import { Switch } from '@/components/ui/switch';
import { useTranslation } from '@/hooks/use-translation';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useApp } from '@/hooks/use-app';

export default function AttendancePage() {
  const { students, setStudents } = useApp();
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();

  const handleStatusChange = (studentId: string, checked: boolean) => {
    setStudents((prevStudents) =>
      prevStudents.map((student) =>
        student.id === studentId
          ? { ...student, status: checked ? 'present' : 'absent' }
          : student
      )
    );
  };
  
  const handleFinish = () => {
    const presentCount = students.filter(s => s.status === 'present').length;
    toast({
        title: t('dailyAttendanceSummary'),
        description: `Attendance has been recorded for ${presentCount} out of ${students.length} students.`,
    });
    router.push('/dashboard');
  };

  return (
    <div>
        <Card>
          <CardHeader>
            <CardTitle>{t('studentList')}</CardTitle>
            <CardDescription>Manually toggle attendance status for each student.</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[75vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('studentName')}</TableHead>
                  <TableHead className="text-right">{t('status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell className="flex items-center justify-end gap-2">
                        <span className="text-xs text-muted-foreground">
                            {student.status === 'present' ? t('present') : t('absent')}
                        </span>
                      <Switch
                        checked={student.status === 'present'}
                        onCheckedChange={(checked) =>
                          handleStatusChange(student.id, checked)
                        }
                        aria-label={`Mark ${student.name} as ${
                          student.status === 'present' ? 'absent' : 'present'
                        }`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleFinish}>{t('finish')}</Button>
          </CardFooter>
        </Card>
    </div>
  );
}
