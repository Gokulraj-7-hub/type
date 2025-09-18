'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { Student } from '@/lib/types';
import { UserPlus, Users } from 'lucide-react';
import { useApp } from '@/hooks/use-app';

export default function StudentManagementPage() {
  const { students, addStudent } = useApp();
  const [newStudentName, setNewStudentName] = useState('');
  const { toast } = useToast();

  const handleRegisterStudent = () => {
    if (!newStudentName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please provide a name for the student.',
      });
      return;
    }

    const newStudent: Student = {
      id: (students.length + 1).toString(),
      name: newStudentName,
      photos: [],
      status: 'absent',
      attendance: 100,
      lastSeen: 'Not yet recorded',
    };

    addStudent(newStudent);
    setNewStudentName('');

    toast({
      title: 'Student Registered',
      description: `${newStudent.name} has been added to the class.`,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'><UserPlus /> Register New Student</CardTitle>
            <CardDescription>Enter the name of the new student to register them in the class.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="student-name">Student Name</Label>
              <Input 
                id="student-name" 
                placeholder="Enter student's full name" 
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleRegisterStudent} disabled={!newStudentName}>
              <UserPlus className="mr-2" />
              Register Student
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'><Users /> Current Students</CardTitle>
            <CardDescription>List of all registered students in the class.</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[70vh] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>{student.id}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
