'use server';
/**
 * @fileOverview A flow for generating attendance insights.
 *
 * - generateAttendanceInsights - A function that generates insights from attendance data.
 * - GenerateAttendanceInsightsInput - The input type for the generateAttendanceInsights function.
 * - GenerateAttendanceInsightsOutput - The return type for the generateAttendanceInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAttendanceInsightsInputSchema = z.object({
  attendanceData: z
    .string()
    .describe(
      'A JSON string of student attendance data. Each object should have name, attendance_percentage, and last_seen properties.'
    ),
  schoolName: z.string().describe('The name of the school.'),
});
export type GenerateAttendanceInsightsInput = z.infer<
  typeof GenerateAttendanceInsightsInputSchema
>;

const GenerateAttendanceInsightsOutputSchema = z.object({
  insights: z
    .string()
    .describe(
      'Actionable insights and trends based on the attendance data, formatted as an HTML string.'
    ),
});
export type GenerateAttendanceInsightsOutput = z.infer<
  typeof GenerateAttendanceInsightsOutputSchema
>;

export async function generateAttendanceInsights(
  input: GenerateAttendanceInsightsInput
): Promise<GenerateAttendanceInsightsOutput> {
  return generateAttendanceInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateAttendanceInsightsPrompt',
  input: {schema: GenerateAttendanceInsightsInputSchema},
  output: {schema: GenerateAttendanceInsightsOutputSchema},
  prompt: `You are an expert school attendance analyst. Your task is to provide actionable insights based on the provided attendance data for {{schoolName}}.

Analyze the following data:
{{{attendanceData}}}

Based on the data, generate a report with the following sections, formatted in HTML with Tailwind CSS classes for styling:
-   **Overall Summary:** A brief overview of the attendance.
-   **Students with Low Attendance:** A list of students with attendance below 80%.
-   **Potential Issues:** Identify any worrying trends (e.g., a student's attendance dropping, multiple students absent on the same day).
-   **Positive Highlights:** Mention students with excellent attendance.
-   **Recommendations:** Suggest concrete actions the teacher or school could take.

Use <ul> and <li> for lists, and <strong> for highlighting key points. Use h3 tags for section titles.`,
});

const generateAttendanceInsightsFlow = ai.defineFlow(
  {
    name: 'generateAttendanceInsightsFlow',
    inputSchema: GenerateAttendanceInsightsInputSchema,
    outputSchema: GenerateAttendanceInsightsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
