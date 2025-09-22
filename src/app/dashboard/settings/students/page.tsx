
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import type { Student } from '@/lib/types';
import { UserPlus, Users, Camera, CheckCircle, XCircle, QrCode, Loader2, Pencil, Trash2, SwitchCamera } from 'lucide-react';
import { useApp } from '@/hooks/use-app';
import { addStudent as addStudentService, updateStudent as updateStudentService, deleteStudent as deleteStudentService } from '@/services/student-service';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import QRCode from 'qrcode';

type FacingMode = 'user' | 'environment';

export default function StudentManagementPage() {
  const { students, addStudent, updateStudent, removeStudent, isLoading: areStudentsLoading } = useApp();
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentRoll, setNewStudentRoll] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('');
  const [newStudentSection, setNewStudentSection] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [lastRegisteredStudent, setLastRegisteredStudent] = useState<Student | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [facingMode, setFacingMode] = useState<FacingMode>('user');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { toast } = useToast();

  const [isQrDialogOpen, setIsQrDialogOpen] = useState(false);
  const [selectedStudentForQr, setSelectedStudentForQr] = useState<Student | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editedName, setEditedName] = useState('');
  const [editedRoll, setEditedRoll] = useState('');
  const [editedClass, setEditedClass] = useState('');
  const [editedSection, setEditedSection] = useState('');


  const getCameraStream = useCallback(async (mode: FacingMode) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode } });
      setHasCameraPermission(true);

      if (videoRef.current) {
        if (videoRef.current.srcObject) {
            (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
        }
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
  }, [toast]);


  useEffect(() => {
    if (isCapturing) {
      getCameraStream(facingMode);
    }

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCapturing, facingMode, getCameraStream]);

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
  
  const handleRegisterStudent = async () => {
    if (!newStudentName.trim() || !newStudentRoll.trim() || !newStudentClass.trim() || !newStudentSection.trim()) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: 'Please fill out all student details.',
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

    setIsRegistering(true);

    const newStudentData = {
      name: newStudentName,
      rollNumber: newStudentRoll,
      class: newStudentClass,
      section: newStudentSection,
      photos: photos,
      status: 'absent' as const,
      attendance: 100,
      lastSeen: 'Not yet recorded',
    };

    try {
      const newStudent = await addStudentService(newStudentData);
      addStudent(newStudent);
      setLastRegisteredStudent(newStudent);
      setNewStudentName('');
      setNewStudentRoll('');
      setNewStudentClass('');
      setNewStudentSection('');
      setPhotos([]);

      toast({
        title: 'Student Registered',
        description: `${newStudent.name} has been added to the class.`,
      });
    } catch(error) {
        toast({
            variant: 'destructive',
            title: 'Registration Failed',
            description: 'Could not save student to the database.',
        });
    } finally {
        setIsRegistering(false);
    }
  };

  const handleEditStudent = (student: Student) => {
    setEditingStudent(student);
    setEditedName(student.name);
    setEditedRoll(student.rollNumber);
    setEditedClass(student.class);
    setEditedSection(student.section);
    setIsEditDialogOpen(true);
  };

  const handleUpdateStudent = async () => {
    if (!editingStudent || !editedName.trim() || !editedRoll.trim() || !editedClass.trim() || !editedSection.trim()) return;

    const updatedData = { 
        name: editedName,
        rollNumber: editedRoll,
        class: editedClass,
        section: editedSection
    };

    try {
      await updateStudentService(editingStudent.id, updatedData);
      updateStudent(editingStudent.id, updatedData);
      toast({
        title: 'Student Updated',
        description: `The student's information has been updated.`,
      });
      setIsEditDialogOpen(false);
      setEditingStudent(null);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update student information.',
      });
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    try {
      await deleteStudentService(studentId);
      removeStudent(studentId);
      toast({
        title: 'Student Deleted',
        description: 'The student has been removed from the class.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: 'Could not delete the student.',
      });
    }
  };

  const getPhotoLabel = (index: number) => {
    if (index === 0) return "Front View";
    if (index === 1) return "Left Profile";
    if (index === 2) return "Right Profile";
    return "";
  }

  const handleGenerateQr = async (student: Student) => {
    if (!student) return;
    try {
      const url = await QRCode.toDataURL(student.id, { width: 256 });
      setQrCodeDataUrl(url);
      setSelectedStudentForQr(student);
      setIsQrDialogOpen(true);
    } catch (err) {
      console.error('Failed to generate QR code:', err);
      toast({
        variant: 'destructive',
        title: 'QR Generation Failed',
        description: 'Could not generate the QR code. Please try again.',
      });
    }
  }
  
  const handleSwitchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const isFormFilled = newStudentName && newStudentRoll && newStudentClass && newStudentSection && photos.length === 3;


  return (
    <>
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'><UserPlus /> Register New Student</CardTitle>
            <CardDescription>Enter the student's details and capture three profile photos.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="student-name">Student Name</Label>
                  <Input 
                    id="student-name" 
                    placeholder="Full name" 
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="student-roll">Roll Number</Label>
                  <Input 
                    id="student-roll" 
                    placeholder="e.g., 101" 
                    value={newStudentRoll}
                    onChange={(e) => setNewStudentRoll(e.target.value)}
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="student-class">Class</Label>
                  <Input 
                    id="student-class" _
                    placeholder="e.g., 10" 
                    value={newStudentClass}
                    onChange={(e) => setNewStudentClass(e.target.value)}
                  />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="student-section">Section</Label>
                  <Input 
                    id="student-section" 
                    placeholder="e.g., B" 
                    value={newStudentSection}
                    onChange={(e) => setNewStudentSection(e.target.value)}
                  />
                </div>
            </div>
            
            {isCapturing ? (
              <div className="space-y-4">
                 <div className="relative">
                  <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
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

            {lastRegisteredStudent && (
              <div className="border-t pt-4 mt-4 space-y-2">
                 <Label>QR Code for {lastRegisteredStudent.name}</Label>
                 <p className="text-sm text-muted-foreground">
                    A unique QR code has been generated for the new student.
                 </p>
                <Button variant="secondary" onClick={() => handleGenerateQr(lastRegisteredStudent)}>
                    <QrCode className="mr-2 h-4 w-4"/>
                    Show QR Code for {lastRegisteredStudent.name}
                </Button>
              </div>
            )}

          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleRegisterStudent} disabled={isRegistering || !isFormFilled}>
              {isRegistering ? (
                  <Loader2 className="mr-2 animate-spin" />
              ) : (
                  <UserPlus className="mr-2" />
              )}
              {isRegistering ? 'Registering...' : 'Register Student'}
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
            {areStudentsLoading ? (
                <div className="flex justify-center items-center p-8">
                    <Loader2 className="animate-spin text-primary" />
                </div>
            ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Roll No.</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Photos</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell>{student.rollNumber}</TableCell>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.class}-{student.section}</TableCell>
                    <TableCell>
                      {student.photos && student.photos.length >= 3 ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleGenerateQr(student)}>
                            <QrCode className="h-4 w-4"/>
                            <span className="sr-only">Generate QR Code</span>
                        </Button>
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => handleEditStudent(student)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit Student</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon" className="h-8 w-8">
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete Student</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the student and all associated data.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteStudent(student.id)}>
                                Continue
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog open={isQrDialogOpen} onOpenChange={setIsQrDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>QR Code for {selectedStudentForQr?.name}</DialogTitle>
                <DialogDescription>
                    Save or print this QR code for the student to use for attendance.
                </DialogDescription>
            </DialogHeader>
            <div className="flex items-center justify-center p-4">
                {qrCodeDataUrl ? (
                    <Image src={qrCodeDataUrl} alt={`QR Code for ${selectedStudentForQr?.name}`} width={256} height={256} />
                ) : (
                    <p>Generating QR code...</p>
                )}
            </div>
        </DialogContent>
    </Dialog>

    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit Student</DialogTitle>
                <DialogDescription>
                    Update the student's information below. Photo data cannot be changed.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="edit-student-name">Student Name</Label>
                        <Input 
                            id="edit-student-name"
                            value={editedName}
                            onChange={(e) => setEditedName(e.target.value)}
                            placeholder="Enter student's full name"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-student-roll">Roll Number</Label>
                        <Input 
                            id="edit-student-roll"
                            value={editedRoll}
                            onChange={(e) => setEditedRoll(e.target.value)}
                            placeholder="e.g., 101"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-student-class">Class</Label>
                        <Input 
                            id="edit-student-class"
                            value={editedClass}
                            onChange={(e) => setEditedClass(e.target.value)}
                            placeholder="e.g., 10"
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-student-section">Section</Label>
                        <Input 
                            id="edit-student-section"
                            value={editedSection}
                            onChange={(e) => setEditedSection(e.target.value)}
                            placeholder="e.g., B"
                        />
                    </div>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleUpdateStudent}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>

    </>
  );
}
