'use server';

/**
 * @fileOverview An AI flow to identify a student from a photo.
 *
 * - identifyStudent - A function that handles the student identification process.
 * - IdentifyStudentInput - The input type for the identifyStudent function.
 * - IdentifyStudentOutput - The return type for the identifyStudent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const StudentSchema = z.object({
  id: z.string().describe('The unique identifier for the student.'),
  name: z.string().describe('The name of the student.'),
});

const IdentifyStudentInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a student, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  students: z.array(StudentSchema).describe('A list of students to match against.'),
});
export type IdentifyStudentInput = z.infer<typeof IdentifyStudentInputSchema>;

const IdentifyStudentOutputSchema = z.object({
    studentId: z.string().optional().describe('The ID of the identified student, if any.'),
    studentName: z.string().optional().describe('The name of the identified student, if any.'),
    message: z.string().describe('A message describing the result of the identification.')
});
export type IdentifyStudentOutput = z.infer<typeof IdentifyStudentOutputSchema>;

export async function identifyStudent(input: IdentifyStudentInput): Promise<IdentifyStudentOutput> {
  return identifyStudentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyStudentPrompt',
  input: { schema: IdentifyStudentInputSchema },
  output: { schema: IdentifyStudentOutputSchema },
  prompt: `You are a highly accurate facial recognition AI for a school attendance system. Your task is to identify a student from a provided photo, even if conditions are not perfect.

You will be given a photo and a list of students with their IDs and names.

Analyze the photo:
{{media url=photoDataUri}}

Compare the face in the photo against this list of students. Your matching should be robust to variations in lighting, angle, and facial expression.
{{#each students}}
- ID: {{id}}, Name: {{name}}
{{/each}}

Your goal is to find the best possible match from the list.

If you can identify a student from the list with reasonable confidence, set the 'studentId' and 'studentName' fields in the output to the corresponding values of the matched student and set the 'message' to "Student identified successfully.".

If you absolutely cannot identify any student from the list in the photo, or if the image is completely unusable (e.g., no face visible), leave 'studentId' and 'studentName' empty and set the 'message' to "Could not recognize a registered student in the photo.".
`,
});

const identifyStudentFlow = ai.defineFlow(
  {
    name: 'identifyStudentFlow',
    inputSchema: IdentifyStudentInputSchema,
    outputSchema: IdentifyStudentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
