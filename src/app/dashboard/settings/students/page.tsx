'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { Student } from '@/lib/types';
import { UserPlus, Users, Camera, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useApp } from '@/hooks/use-app';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import Image from 'next/image';

export default function StudentManagementPage() {
  const { students, addStudent } = useApp();
  const [newStudentName, setNewStudentName] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!isCapturing) {
      // Stop camera stream when not capturing
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
        videoRef.current.srcObject = null;
      }
      return;
    }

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
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCapturing, toast]);

  const handleCapturePhoto = () => {
    if (!videoRef.current || !canvasRef.current || photos.length >= 3) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const photoDataUri = canvas.toDataURL('image/jpeg');
      setPhotos(prev => [...prev, photoDataUri]);
      if (photos.length === 2) {
        setIsCapturing(false);
      }
    }
  };
  
  const handleRegisterStudent = () => {
    if (!newStudentName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please provide a name for the student.',
      });
      return;
    }

    if (photos.length < 3) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please capture all three photos for the student.',
      });
      return;
    }

    const newStudent: Student = {
      id: (students.length + 1).toString(),
      name: newStudentName,
      photos: photos,
      status: 'absent',
      attendance: 100,
      lastSeen: 'Not yet recorded',
    };

    addStudent(newStudent);
    setNewStudentName('');
    setPhotos([]);

    toast({
      title: 'Student Registered',
      description: `${newStudent.name} has been added to the class.`,
    });
  };

  const getPhotoLabel = (index: number) => {
    if (index === 0) return "Front View";
    if (index === 1) return "Left Profile";
    if (index === 2) return "Right Profile";
    return "";
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'><UserPlus /> Register New Student</CardTitle>
            <CardDescription>Enter the student's name and capture three photos: front, left, and right profiles.</CardDescription>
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
              <div className="space-y-4">
                 <div className="relative">
                  <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                {hasCameraPermission === false && (
                    <Alert variant="destructive">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>Please allow camera access to use this feature.</AlertDescription>
                    </Alert>
                )}
                <Button onClick={handleCapturePhoto} disabled={!hasCameraPermission || photos.length >= 3}>
                  <Camera className="mr-2" /> Capture {getPhotoLabel(photos.length)}
                </Button>
                <Button variant="outline" onClick={() => setIsCapturing(false)}>Cancel</Button>
              </div>
            ) : (
                <Button onClick={() => setIsCapturing(true)} disabled={photos.length >= 3}>
                    <Camera className="mr-2" /> Start Photo Capture
                </Button>
            )}

            <div className="space-y-2">
              <Label>Captured Photos ({photos.length}/3)</Label>
              <div className="grid grid-cols-3 gap-4">
                {photos.map((photo, index) => (
                  <div key={index} className="relative aspect-square">
                    <Image src={photo} alt={`Student photo ${index + 1}`} layout="fill" objectFit="cover" className="rounded-md" />
                    <div className="absolute bottom-0 w-full bg-black/50 text-white text-xs text-center p-1 rounded-b-md">{getPhotoLabel(index)}</div>
                  </div>
                ))}
                {Array.from({ length: 3 - photos.length }).map((_, index) => (
                  <div key={index} className="aspect-square bg-muted rounded-md flex items-center justify-center">
                    <Camera className="text-muted-foreground" />
                  </div>
                ))}
              </div>
               {photos.length > 0 && <Button variant="link" onClick={() => setPhotos([])}>Clear Photos</Button>}
            </div>

          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleRegisterStudent} disabled={!newStudentName || photos.length < 3}>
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
                  <TableHead>Photos</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>{student.id}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>
                      {student.photos && student.photos.length >= 3 ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </TableCell>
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
