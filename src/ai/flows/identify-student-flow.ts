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
  photos: z.array(z.string()).describe("A list of student photos as data URIs."),
});

const IdentifyStudentInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a student to identify, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
  students: z.array(StudentSchema).describe('A list of students to match against, each with reference photos.'),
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
  prompt: `You are a sophisticated facial recognition AI for a school attendance system. Your task is to identify which student from a provided list is in a photo. You will be given multiple reference photos for each student to improve accuracy.

Analyze the photo to be identified:
{{media url=photoDataUri}}

Here is the list of registered students with their reference photos:
{{#each students}}
---
Student:
- ID: {{id}}
- Name: {{name}}
- Reference Photos:
  {{#each photos}}
  - Photo {{@index}}: {{media url=this}}
  {{/each}}
---
{{/each}}

From the list, determine which student is in the photo. You must compare the input photo against all reference photos for each student to find the best possible match. You must always return the student you believe is the closest match, even if the confidence is not 100%.

If you find a match, set the 'studentId' and 'studentName' fields to the values of the matched student and set the 'message' to "Student identified successfully.".

If the photo does not contain a recognizable face or is completely unusable, leave 'studentId' and 'studentName' empty and set the 'message' to "Could not recognize a registered student in the photo.".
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
