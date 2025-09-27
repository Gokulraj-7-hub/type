
'use server';
/**
 * @fileOverview A flow for identifying a student from a photo.
 *
 * - identifyStudent - A function that handles the student identification process.
 * - IdentifyStudentInput - The input type for the identifyStudent function.
 * - IdentifyStudentOutput - The return type for the identifyStudent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StudentSchema = z.object({
  id: z.string().describe('The unique ID of the student.'),
  name: z.string().describe('The name of the student.'),
  photos: z.array(z.string()).describe("An array of photo data URIs for the student. These must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});

const IdentifyStudentInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "The photo of the person to identify, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  students: z
    .array(StudentSchema)
    .describe('A list of potential students to match against.'),
});
export type IdentifyStudentInput = z.infer<typeof IdentifyStudentInputSchema>;

const IdentifyStudentOutputSchema = z.object({
  studentIds: z
    .array(z.string())
    .describe(
      'An array of IDs for the identified students. If no students are recognized, an empty array should be returned.'
    ),
});
export type IdentifyStudentOutput = z.infer<typeof IdentifyStudentOutputSchema>;

export async function identifyStudent(
  input: IdentifyStudentInput
): Promise<IdentifyStudentOutput> {
  return identifyStudentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyStudentPrompt',
  input: {schema: IdentifyStudentInputSchema},
  output: {schema: IdentifyStudentOutputSchema},
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a highly accurate facial recognition system. Your task is to identify all students from a provided photo by comparing it against a list of registered students.

Here is the photo of the people to identify:
{{media url=photoDataUri}}

Here is the list of registered students and their reference photos:
{{#each students}}
### Student: {{name}} (ID: {{id}})
{{#each photos}}
- Reference Photo: {{media url=this}}
{{/each}}
---
{{/each}}

Please analyze the main photo and determine which students are present in it.
- You must compare the provided photo against all reference photos for every student.
- Students may be looking in different directions or have different expressions.
- Based on your analysis, you must return an array of IDs for all students that you can confidently identify in the photo.
- If you are absolutely certain that no one in the photo matches any of the students in the list, return an empty array.
`,
});

const identifyStudentFlow = ai.defineFlow(
  {
    name: 'identifyStudentFlow',
    inputSchema: IdentifyStudentInputSchema,
    outputSchema: IdentifyStudentOutputSchema,
  },
  async (input) => {
    // Filter out students with invalid photo URIs
    const filteredStudents = input.students.map(student => ({
        ...student,
        photos: student.photos.filter(photo => photo && photo.startsWith('data:image')),
    })).filter(student => student.photos.length > 0);

    const filteredInput = {
        ...input,
        students: filteredStudents,
    };

    const {output} = await prompt(filteredInput);
    return output!;
  }
);
