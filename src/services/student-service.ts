
'use server';

import { db } from '@/lib/firebase';
import type { Student } from '@/lib/types';
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, updateDoc, query, where } from 'firebase/firestore';

export async function getStudents(filters?: { class?: string; section?: string }): Promise<Student[]> {
  try {
    const studentsCollection = collection(db, 'students');
    let q = query(studentsCollection);

    if (filters?.class) {
      q = query(q, where('class', '==', filters.class));
    }
    if (filters?.section) {
      q = query(q, where('section', '==', filters.section));
    }

    const studentSnapshot = await getDocs(q);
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

export async function updateStudent(id: string, data: Partial<Student>): Promise<void> {
    try {
        const studentRef = doc(db, 'students', id);
        await updateDoc(studentRef, data);
    } catch (error) {
        console.error("Error updating student: ", error);
        throw new Error("Failed to update student in the database.");
    }
}

export async function deleteStudent(id: string): Promise<void> {
    try {
        const studentRef = doc(db, 'students', id);
        await deleteDoc(studentRef);
    } catch (error) {
        console.error("Error deleting student: ", error);
        throw new Error("Failed to delete student from the database.");
    }
}
