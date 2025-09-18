'use client';

import { useState, useEffect, useRef } from 'react';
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { students as initialStudents } from '@/lib/data';
import type { Student } from '@/lib/types';
import { Camera, QrCode, WifiOff, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { identifyStudent } from '@/ai/flows/identify-student-flow';

export default function AttendancePage() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [isOffline, setIsOffline] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };

    getCameraPermission();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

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
    toast({
        title: t('dailyAttendanceSummary'),
        description: `Attendance has been recorded for ${students.length} students.`,
    });
    router.push('/dashboard');
  };

  const handleScanFace = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsScanning(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) {
        setIsScanning(false);
        return;
    }

    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const photoDataUri = canvas.toDataURL('image/jpeg');

    try {
      const studentList = students.map(s => ({ id: s.id, name: s.name }));
      const result = await identifyStudent({ photoDataUri, students: studentList });

      if (result.studentId && result.studentName) {
        handleStatusChange(result.studentId, true);
        toast({
            title: "Student Identified",
            description: `${result.studentName} has been marked as present.`,
        });
      } else {
        toast({
            variant: "destructive",
            title: "Scan Failed",
            description: result.message || "Could not identify the student. Please try again.",
        });
      }
    } catch (error) {
        console.error("Error identifying student:", error);
        toast({
            variant: "destructive",
            title: "Identification Error",
            description: "An unexpected error occurred during face scan.",
        });
    } finally {
        setIsScanning(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <canvas ref={canvasRef} className="hidden"></canvas>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('attendanceMarking')}</CardTitle>
            <CardDescription>
              The camera feed is now active for face detection.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-video w-full rounded-lg bg-secondary flex items-center justify-center">
              <video ref={videoRef} className="w-full h-full object-cover rounded-lg" autoPlay muted playsInline />
              <div className="absolute inset-0 border-2 border-dashed border-primary rounded-lg m-8 flex items-center justify-center pointer-events-none">
                <p className="text-primary font-semibold bg-background/50 px-2 py-1 rounded">Face Detection Area</p>
              </div>
              {isOffline && (
                <div className="absolute top-4 right-4 flex items-center gap-2 rounded-full bg-destructive px-3 py-1 text-xs text-destructive-foreground">
                  <WifiOff className="h-4 w-4" />
                  <span>{t('offline')}</span>
                </div>
              )}
            </div>
            {hasCameraPermission === false && (
                <Alert variant="destructive" className="mt-4">
                    <Camera className="h-4 w-4" />
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access in your browser settings to use this feature.
                    </AlertDescription>
                </Alert>
            )}
          </CardContent>
          <CardFooter className="flex gap-4">
            <Button className="flex-1" size="lg" onClick={handleScanFace} disabled={hasCameraPermission !== true || isScanning}>
              {isScanning ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Camera className="mr-2 h-4 w-4" />
              )}
              {isScanning ? "Scanning..." : t('scanFace')}
            </Button>
            <Button variant="outline" className="flex-1" size="lg">
              <QrCode className="mr-2 h-4 w-4" />
              {t('scanQR')}
            </Button>
          </CardFooter>
        </Card>
      </div>
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>{t('studentList')}</CardTitle>
            <CardDescription>Manually toggle attendance status.</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[60vh] overflow-y-auto">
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
            <Button className="w-full" onClick={handleFinish}>{t('finish')}</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
