
'use server';

import { db } from '@/lib/firebase';
import type { Student } from '@/lib/types';
import { collection, getDocs, addDoc, doc, setDoc } from 'firebase/firestore';

export async function getStudents(): Promise<Student[]> {
  try {
    const studentsCollection = collection(db, 'students');
    const studentSnapshot = await getDocs(studentsCollection);
    const studentList = studentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
    return studentList;
  } catch (error) {
    console.error("Error fetching students: ", error);
    return [];
  }
}

export async function addStudent(student: Omit<Student, 'id'>): Promise<Student> {
    try {
        const studentRef = await addDoc(collection(db, 'students'), student);
        const newStudent: Student = {
            id: studentRef.id,
            ...student
        }
        return newStudent;
    } catch (error) {
        console.error("Error adding student: ", error);
        throw new Error("Failed to add student to the database.");
    }
}
