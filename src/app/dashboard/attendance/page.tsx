
'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useTranslation } from '@/hooks/use-translation';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useApp } from '@/hooks/use-app';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Camera, Loader2, UserCheck, UserX, QrCode, SwitchCamera, AlertCircle } from 'lucide-react';
import { identifyStudent } from '@/ai/flows/identify-student-flow';
import jsQR from 'jsqr';

type FacingMode = 'user' | 'environment';

function ScanFace({
  onStudentsIdentified,
}: {
  onStudentsIdentified: (studentIds: string[]) => void;
}) {
  const [isScanning, setIsScanning] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { students } = useApp();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [facingMode, setFacingMode] = useState<FacingMode>('user');
  const [serviceError, setServiceError] = useState<string | null>(null);

  const getCameraStream = useCallback(async (mode: FacingMode) => {
    try {
      // Ensure existing stream is stopped
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasCameraPermission(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
    }
  }, []);

  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (open) {
      setServiceError(null);
      getCameraStream(facingMode);
    } else {
      // Ensure camera is off when dialog is closed
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    }
  }

  useEffect(() => {
    if (isDialogOpen) {
      getCameraStream(facingMode);
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isDialogOpen, facingMode, getCameraStream]);

  const handleCapture = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsScanning(true);
    setServiceError(null);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const photoDataUri = canvas.toDataURL('image/jpeg');
      
      try {
        const result = await identifyStudent({
            photoDataUri: photoDataUri,
            students: students.map(s => ({ id: s.id, name: s.name, photos: s.photos }))
        });

        if (result.studentIds.length > 0) {
          onStudentsIdentified(result.studentIds);
          const identifiedNames = result.studentIds.map(id => students.find(s => s.id === id)?.name).filter(Boolean);
          toast({
            title: 'Students Identified',
            description: `${identifiedNames.join(', ')} marked as present.`,
          });
          handleOpenChange(false);
        } else {
          toast({
            variant: 'destructive',
            title: 'Scan Failed',
            description: 'Could not recognize any students. Please try again.',
          });
        }
      } catch (error: any) {
        console.error('Error identifying student:', error);
        const errorMessage = error.message || '';
        if (errorMessage.includes('503') || errorMessage.toLowerCase().includes('service is currently unavailable') || errorMessage.toLowerCase().includes('model is overloaded')) {
             setServiceError('The face recognition service is currently overloaded. Please try again in a few moments.');
        } else {
            toast({
              variant: 'destructive',
              title: 'Identification Error',
              description: 'An error occurred during face recognition.',
            });
            handleOpenChange(false);
        }
      } finally {
        setIsScanning(false);
      }
    }
  };

  const handleSwitchCamera = () => {
    setFacingMode(prev => {
        const newMode = prev === 'user' ? 'environment' : 'user';
        getCameraStream(newMode);
        return newMode;
    });
  };

  return (
    <>
      <Button onClick={() => handleOpenChange(true)} className="w-full">
        <Camera className="mr-2" />
        {t('scanFace')}
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Face Scan</DialogTitle>
            <DialogDescription>
              Position the student's face in the center of the frame and click
              capture.
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <video
              ref={videoRef}
              className="w-full aspect-video rounded-md bg-muted"
              autoPlay
              muted
              playsInline
            />
            <canvas ref={canvasRef} className="hidden" />
            {isScanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-md">
                <Loader2 className="h-12 w-12 text-white animate-spin" />
              </div>
            )}
             {hasCameraPermission && (
                <Button onClick={handleSwitchCamera} variant="outline" size="icon" className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 border-none text-white">
                    <SwitchCamera />
                    <span className="sr-only">Switch Camera</span>
                </Button>
             )}
          </div>
          {serviceError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Service Unavailable</AlertTitle>
              <AlertDescription>{serviceError}</AlertDescription>
            </Alert>
          )}
          {hasCameraPermission === false && !serviceError && (
            <Alert variant="destructive">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access to use this feature.
              </AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button
              onClick={handleCapture}
              disabled={isScanning || !hasCameraPermission}
              className="w-full"
              size="lg"
            >
              {isScanning ? (
                <Loader2 className="mr-2 animate-spin" />
              ) : (
                <Camera className="mr-2" />
              )}
              {isScanning ? 'Analyzing...' : 'Capture & Identify'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ScanQR({
  onStudentIdentified,
}: {
  onStudentIdentified: (studentId: string) => void;
}) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>();
  const { students } = useApp();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [facingMode, setFacingMode] = useState<FacingMode>('environment');

  const stopScanning = useCallback(() => {
    if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
        animationFrameId.current = undefined;
    }
    if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
    }
  }, []);

  const scanQRCode = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!video.videoHeight || !video.videoWidth) {
        if (animationFrameId.current !== undefined) {
          animationFrameId.current = requestAnimationFrame(scanQRCode);
        }
        return;
      };

      canvas.height = video.videoHeight;
      canvas.width = video.videoWidth;

      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        try {
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
            });

            if (code) {
                const studentId = code.data;
                const studentExists = students.some(s => s.id === studentId);
                
                if (studentExists) {
                    onStudentIdentified(studentId);
                    const student = students.find(s => s.id === studentId);
                    toast({
                        title: 'QR Code Scanned',
                        description: `${student?.name} marked as present.`,
                    });
                    handleOpenChange(false); 
                } else {
                    toast({
                        variant: 'destructive',
                        title: 'Invalid QR Code',
                        description: 'This QR code does not correspond to any student.',
                    });
                }
            }
        } catch (e) {
            console.error('jsQR error:', e);
        }
      }
    }
    if (animationFrameId.current !== undefined) {
        animationFrameId.current = requestAnimationFrame(scanQRCode);
    }
  }, [students, onStudentIdentified, toast]);
  
  const getCameraStream = useCallback(async (mode: FacingMode) => {
    stopScanning(); // Stop any existing scan before starting a new one
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode } });
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(e => {
                console.error("Video play failed:", e);
                setHasCameraPermission(false);
            });
            animationFrameId.current = requestAnimationFrame(scanQRCode);
        }
        setHasCameraPermission(true);
    } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
    }
  }, [scanQRCode, stopScanning]);


  const handleOpenChange = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      stopScanning();
    }
  }

  useEffect(() => {
    if (isDialogOpen) {
        getCameraStream(facingMode);
    } else {
        stopScanning();
    }

    return stopScanning;
  }, [isDialogOpen, facingMode, getCameraStream, stopScanning]);

  const handleSwitchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  return (
    <>
      <Button onClick={() => handleOpenChange(true)} variant="outline" className="w-full">
        <QrCode className="mr-2" />
        {t('scanQR')}
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Scan Student QR Code</DialogTitle>
            <DialogDescription>
              Position the student's QR code in front of the camera.
            </DialogDescription>
          </DialogHeader>
          <div className="relative">
            <video
              ref={videoRef}
              className="w-full aspect-video rounded-md bg-muted"
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />
            {hasCameraPermission && (
                <Button onClick={handleSwitchCamera} variant="outline" size="icon" className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 border-none text-white">
                    <SwitchCamera />
                    <span className="sr-only">Switch Camera</span>
                </Button>
            )}
          </div>
          {hasCameraPermission === false && (
            <Alert variant="destructive">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please enable camera permissions in your browser settings.
              </AlertDescription>
            </Alert>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}


export default function AttendancePage() {
  const { students, setStudents } = useApp();
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();

  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('');

  const availableClasses = useMemo(() => [...new Set(students.map(s => s.class))], [students]);
  const availableSections = useMemo(() => [...new Set(students.filter(s => s.class === selectedClass).map(s => s.section))], [students, selectedClass]);

  useEffect(() => {
    if (availableClasses.length > 0 && !selectedClass) {
      setSelectedClass(availableClasses[0]);
    }
  }, [availableClasses, selectedClass]);
  
  useEffect(() => {
    if (availableSections.length > 0 && !selectedSection) {
      setSelectedSection(availableSections[0]);
    } else if (availableSections.length === 0) {
      setSelectedSection('');
    }
  }, [availableSections, selectedSection]);

  const filteredStudents = useMemo(() => {
    return students.filter(student => {
        const classMatch = !selectedClass || student.class === selectedClass;
        const sectionMatch = !selectedSection || student.section === selectedSection;
        return classMatch && sectionMatch;
    });
  }, [students, selectedClass, selectedSection]);


  const handleStatusChange = (studentId: string, checked: boolean) => {
    setStudents((prevStudents) =>
      prevStudents.map((student) =>
        student.id === studentId
          ? { ...student, status: checked ? 'present' : 'absent' }
          : student
      )
    );
  };

  const handleStudentsIdentified = (studentIds: string[]) => {
    setStudents((prevStudents) =>
      prevStudents.map((student) =>
        studentIds.includes(student.id)
          ? { ...student, status: 'present' }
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
    <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>{t('attendanceMarking')}</CardTitle>
                    <CardDescription>
                        Use face or QR scanning for quick attendance, or manually toggle status.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <ScanFace onStudentsIdentified={handleStudentsIdentified} />
                    <ScanQR onStudentIdentified={(studentId) => handleStudentsIdentified([studentId])} />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>{t('filterBy')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Select value={selectedClass} onValueChange={(value) => { setSelectedClass(value); setSelectedSection(''); }}>
                        <SelectTrigger>
                            <SelectValue placeholder={t('class')} />
                        </SelectTrigger>
                        <SelectContent>
                           {availableClasses.map((c, index) => <SelectItem key={`${c}-${index}`} value={c}>Class {c}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={selectedSection} onValueChange={setSelectedSection} disabled={!selectedClass}>
                        <SelectTrigger>
                            <SelectValue placeholder={t('section')} />
                        </SelectTrigger>
                        <SelectContent>
                           {availableSections.map((s, index) => <SelectItem key={`${s}-${index}`} value={s}>Section {s}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={() => { setSelectedClass(''); setSelectedSection(''); }} disabled={!selectedClass && !selectedSection}>
                        Clear Filters
                    </Button>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
            <CardHeader>
                <CardTitle>{t('studentList')}</CardTitle>
                <CardDescription>Manually toggle attendance status for each student.</CardDescription>
            </CardHeader>
            <CardContent className="max-h-[75vh] overflow-y-auto">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Roll No.</TableHead>
                    <TableHead>{t('studentName')}</TableHead>
                    <TableHead>{t('class')}</TableHead>
                    <TableHead className="text-right">{t('status')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredStudents.map((student) => (
                    <TableRow key={student.id}>
                        <TableCell>{student.rollNumber}</TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.class}-{student.section}</TableCell>
                        <TableCell className="flex items-center justify-end gap-2">
                            <span className={`text-xs font-semibold ${student.status === 'present' ? 'text-green-600' : 'text-red-600'}`}>
                                {student.status === 'present' ? (
                                    <div className="flex items-center gap-1">
                                        <UserCheck size={14} />
                                        {t('present')}
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-1">
                                        <UserX size={14} />
                                        {t('absent')}
                                    </div>
                                )}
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
    </div>
  );
}

    