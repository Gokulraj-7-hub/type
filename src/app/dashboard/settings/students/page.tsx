'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import type { Student } from '@/lib/types';
import { Camera, Loader2, UserPlus, Users, ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useApp } from '@/hooks/use-app';

type CaptureStep = 'front' | 'left' | 'right' | 'done';

export default function StudentManagementPage() {
  const { students, addStudent } = useApp();
  const [newStudentName, setNewStudentName] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImages, setCapturedImages] = useState<{ front?: string; left?: string; right?: string }>({});
  const [captureStep, setCaptureStep] = useState<CaptureStep>('front');
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const stepInstructions = {
    front: 'Look directly at the camera (Front View)',
    left: 'Turn your head to your right (Left Profile)',
    right: 'Turn your head to your left (Right Profile)',
    done: 'All photos captured!',
  };

  useEffect(() => {
    if (isCapturing) {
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
              description: 'Please enable camera permissions in your browser settings.',
            });
            setIsCapturing(false);
          }
        };
        getCameraPermission();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
              const stream = videoRef.current.srcObject as MediaStream;
              stream.getTracks().forEach(track => track.stop());
            }
          };
    }
  }, [isCapturing, toast]);

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    
    if (!context) return;
    
    context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
    const photoDataUri = canvas.toDataURL('image/jpeg');

    setCapturedImages(prev => ({ ...prev, [captureStep]: photoDataUri }));

    if (captureStep === 'front') setCaptureStep('left');
    else if (captureStep === 'left') setCaptureStep('right');
    else if (captureStep === 'right') {
        setCaptureStep('done');
        setIsCapturing(false);
    }
  };

  const startCapture = () => {
    setCapturedImages({});
    setCaptureStep('front');
    setIsCapturing(true);
  }

  const handleRegisterStudent = () => {
    if (!newStudentName.trim() || Object.keys(capturedImages).length < 3) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please provide a name and capture all three photos.',
      });
      return;
    }

    const newStudent: Student = {
      id: (students.length + 1).toString(),
      name: newStudentName,
      photos: [capturedImages.front!, capturedImages.left!, capturedImages.right!],
      status: 'absent',
      attendance: 100,
      lastSeen: 'Not yet recorded',
    };

    addStudent(newStudent);
    setNewStudentName('');
    setCapturedImages({});
    setCaptureStep('front');

    toast({
      title: 'Student Registered',
      description: `${newStudent.name} has been added to the class with 3 reference photos.`,
    });
  };
  
  const allPhotosTaken = Object.keys(capturedImages).length === 3;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
        <canvas ref={canvasRef} className="hidden"></canvas>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'><UserPlus /> Register New Student</CardTitle>
            <CardDescription>Capture three photos of a student (front, left, right) and enter their name to register.</CardDescription>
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
            
            {isCapturing ? (
                 <div className="relative aspect-video w-full rounded-lg bg-secondary flex items-center justify-center">
                    <video ref={videoRef} className="w-full h-full object-cover rounded-lg" autoPlay muted playsInline />
                    <div className="absolute inset-0 border-2 border-dashed border-primary rounded-lg m-8 flex items-center justify-center pointer-events-none">
                        <p className="text-primary font-semibold bg-background/50 px-2 py-1 rounded">{stepInstructions[captureStep]}</p>
                    </div>
                 </div>
            ) : allPhotosTaken ? (
                <div className='space-y-2'>
                    <Label>Captured Photos</Label>
                    <div className="grid grid-cols-3 gap-4">
                        {Object.entries(capturedImages).map(([key, src]) => (
                            <div key={key} className="relative aspect-square w-full rounded-lg bg-secondary flex items-center justify-center overflow-hidden">
                                <Image src={src} alt={`${key} view of student`} layout='fill' objectFit='cover' />
                                <p className='absolute bottom-1 right-1 text-xs font-semibold bg-background/70 px-1 rounded capitalize'>{key}</p>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="aspect-video w-full rounded-lg bg-secondary flex flex-col items-center justify-center text-muted-foreground">
                    <Camera className="h-16 w-16 mb-4" />
                    <p>Student photos will appear here after capture</p>
                </div>
            )}

            {hasCameraPermission === false && !isCapturing && (
                <Alert variant="destructive" className="mt-4">
                    <Camera className="h-4 w-4" />
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access to start capturing a photo.
                    </AlertDescription>
                </Alert>
            )}

          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <div className='w-full flex gap-4'>
                {isCapturing ? (
                    <Button className="flex-1" size="lg" onClick={handleCapture} disabled={hasCameraPermission !== true}>
                        <Camera className="mr-2" />
                        Capture {captureStep} Photo
                    </Button>
                ) : (
                    <Button className="flex-1" size="lg" onClick={startCapture}>
                        <Camera className="mr-2" />
                        {allPhotosTaken ? 'Retake Photos' : 'Start Camera'}
                    </Button>
                )}
                <Button className="flex-1" size="lg" variant="default" onClick={handleRegisterStudent} disabled={!allPhotosTaken || !newStudentName}>
                  <UserPlus className="mr-2" />
                  Register Student
                </Button>
            </div>
            
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden flex">
                <div className={`h-full bg-primary transition-all duration-300 ${Object.keys(capturedImages).length >= 1 ? 'w-1/3' : 'w-0'}`} />
                <div className={`h-full bg-primary transition-all duration-300 ${Object.keys(capturedImages).length >= 2 ? 'w-1/3' : 'w-0'}`} />
                <div className={`h-full bg-primary transition-all duration-300 ${Object.keys(capturedImages).length >= 3 ? 'w-1/3' : 'w-0'}`} />
            </div>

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
                  <TableHead className='text-right'>Photos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>{student.id}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell className='text-right font-mono text-xs'>{student.photos.length}/3</TableCell>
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
