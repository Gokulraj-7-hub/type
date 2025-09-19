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
  studentId: z
    .string()
    .describe(
      'The ID of the identified student, or "unknown" if no match is found.'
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
  prompt: `You are a highly accurate facial recognition system. Your task is to identify a student from a provided photo by comparing it against a list of registered students.

Here is the photo of the person to identify:
{{media url=photoDataUri}}

Here is the list of registered students and their reference photos:
{{#each students}}
### Student: {{name}} (ID: {{id}})
{{#each photos}}
- Reference Photo: {{media url=this}}
{{/each}}
---
{{/each}}

Please analyze the main photo and determine which student it is.
- You must compare the provided photo against all reference photos for every student.
- The student may be looking in a different direction or have a slightly different expression.
- Based on your analysis, you must return the ID of the student that is the closest match.
- If you are absolutely certain that the person in the photo is not any of the students in the list, and only in that case, return "unknown".
- You must always return an ID, even if the match is not perfect. Return the ID of the most likely student.
`,
});

const identifyStudentFlow = ai.defineFlow(
  {
    name: 'identifyStudentFlow',
    inputSchema: IdentifyStudentInputSchema,
    outputSchema: IdentifyStudentOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
