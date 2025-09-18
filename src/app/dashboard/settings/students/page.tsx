
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { students as initialStudents } from '@/lib/data';
import type { Student } from '@/lib/types';
import { Camera, Loader2, UserPlus, Users } from 'lucide-react';
import Image from 'next/image';


export default function StudentManagementPage() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [newStudentName, setNewStudentName] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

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
    setCapturedImage(photoDataUri);
    setIsCapturing(false);
  };

  const handleRegisterStudent = () => {
    if (!newStudentName.trim() || !capturedImage) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please provide a name and capture a photo.',
      });
      return;
    }

    const newStudent: Student = {
      id: (students.length + 1).toString(),
      name: newStudentName,
      status: 'absent',
      attendance: 100,
      lastSeen: 'Not yet recorded',
      // In a real application, you would save the image to a storage service
      // and store the URL. For this prototype, we'll just show we have the image.
    };

    setStudents([...students, newStudent]);
    setNewStudentName('');
    setCapturedImage(null);

    toast({
      title: 'Student Registered',
      description: `${newStudent.name} has been added to the class.`,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
        <canvas ref={canvasRef} className="hidden"></canvas>
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'><UserPlus /> Register New Student</CardTitle>
            <CardDescription>Capture a student's photo and enter their name to register them.</CardDescription>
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
                        <p className="text-primary font-semibold bg-background/50 px-2 py-1 rounded">Position face within the frame</p>
                    </div>
                 </div>
            ) : capturedImage ? (
                <div className='space-y-2'>
                    <Label>Captured Photo</Label>
                    <div className="relative aspect-video w-full rounded-lg bg-secondary flex items-center justify-center overflow-hidden">
                        <Image src={capturedImage} alt="Captured student photo" layout='fill' objectFit='cover' />
                    </div>
                </div>
            ) : (
                <div className="aspect-video w-full rounded-lg bg-secondary flex flex-col items-center justify-center text-muted-foreground">
                    <Camera className="h-16 w-16 mb-4" />
                    <p>Photo will appear here</p>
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
          <CardFooter className="flex gap-4">
            {isCapturing ? (
                <Button className="flex-1" size="lg" onClick={handleCapture} disabled={hasCameraPermission !== true}>
                    <Camera className="mr-2" />
                    Capture Photo
                </Button>
            ) : (
                <Button className="flex-1" size="lg" onClick={() => { setCapturedImage(null); setIsCapturing(true); }}>
                    <Camera className="mr-2" />
                    {capturedImage ? 'Retake Photo' : 'Start Camera'}
                </Button>
            )}
            <Button className="flex-1" size="lg" variant="default" onClick={handleRegisterStudent} disabled={!capturedImage || !newStudentName}>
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
