
import type { Student, ClassInfo } from './types';

// This data is now fetched from Firebase, so this local array is empty.
export const students: Student[] = [];

export const classInfo: ClassInfo = {
  name: 'Class 10-B',
  totalStudents: 32,
  presentToday: 28,
  absentToday: 4,
};

export const attendanceTrend = [
  { date: 'Mon', attendance: 92 },
  { date: 'Tue', attendance: 88 },
  { date: 'Wed', attendance: 95 },
  { date: 'Thu', attendance: 85 },
  { date: 'Fri', attendance: 98 },
  { date: 'Sat', attendance: 100 },
];

export const districtAttendance = [
    { district: "Amritsar", attendance: 85 },
    { district: "Barnala", attendance: 92 },
    { district: "Bathinda", attendance: 78 },
    { district: "Faridkot", attendance: 88 },
    { district: "Jalandhar", attendance: 95 },
    { district: "Ludhiana", attendance: 91 },
    { district: "Patiala", attendance: 82 },
];
