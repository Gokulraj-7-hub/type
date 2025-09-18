import type { Student, ClassInfo } from './types';

export const students: Student[] = [
  { id: '1', name: 'Aarav Sharma', photos: [], status: 'present', attendance: 95, lastSeen: 'Today' },
  { id: '2', name: 'Diya Patel', photos: [], status: 'present', attendance: 98, lastSeen: 'Today' },
  { id: '3', name: 'Karan Singh', photos: [], status: 'absent', attendance: 82, lastSeen: 'Yesterday' },
  { id: '4', name: 'Priya Kumar', photos: [], status: 'present', attendance: 91, lastSeen: 'Today' },
  { id: '5', name: 'Rohan Joshi', photos: [], status: 'present', attendance: 88, lastSeen: 'Today' },
  { id: '6', name: 'Saanvi Gupta', photos: [], status: 'absent', attendance: 76, lastSeen: '2 days ago' },
  { id: '7', name: 'Vivaan Reddy', photos: [], status: 'present', attendance: 99, lastSeen: 'Today' },
  { id: '8', name: 'Zara Khan', photos: [], status: 'present', attendance: 93, lastSeen: 'Today' },
];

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
