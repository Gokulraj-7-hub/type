
export type UserRole = 'teacher' | 'admin';

export type Student = {
  id: string;
  name: string;
  photos: string[];
  status: 'present' | 'absent';
  attendance: number;
  lastSeen: string;
};

export type ClassInfo = {
  name: string;
  totalStudents: number;
  presentToday: number;
  absentToday: number;
};
