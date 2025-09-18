'use server';

/**
 * @fileOverview Generates actionable insights from attendance data using AI.
 *
 * - generateAttendanceInsights - A function that analyzes attendance data and identifies trends.
 * - GenerateAttendanceInsightsInput - The input type for the generateAttendanceInsights function.
 * - GenerateAttendanceInsightsOutput - The return type for the generateAttendanceInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateAttendanceInsightsInputSchema = z.object({
  attendanceData: z
    .string()
    .describe('Attendance data in JSON format, including student names, dates, and attendance status.'),
  schoolName: z.string().describe('The name of the school.'),
});
export type GenerateAttendanceInsightsInput = z.infer<
  typeof GenerateAttendanceInsightsInputSchema
>;

const GenerateAttendanceInsightsOutputSchema = z.object({
  insights: z
    .string()
    .describe(
      'Actionable insights derived from the attendance data, including trends, patterns, and potential issues. Should be formatted for readability in reports.'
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
  prompt: `You are an AI assistant specialized in analyzing school attendance data to identify trends, patterns, and potential issues. Your goal is to provide actionable insights that can help administrators improve student attendance and overall school performance.

You are working with data from {{schoolName}}.

Analyze the following attendance data:

{{attendanceData}}

Provide clear and concise insights, highlighting any significant trends, patterns, or anomalies. Suggest potential reasons for the observed trends and recommend data-driven strategies to improve attendance rates. The insights must be easily understood by school administrators and should be formatted for inclusion in reports.

Focus on answering these key questions:

- What are the overall attendance trends?
- Are there specific groups of students with consistently low attendance?
- Are there particular days or times with higher absence rates?
- What might be the underlying causes of these trends?
- What specific actions can the school take to address these issues?
`,
});

const generateAttendanceInsightsFlow = ai.defineFlow(
  {
    name: 'generateAttendanceInsightsFlow',
    inputSchema: GenerateAttendanceInsightsInputSchema,
    outputSchema: GenerateAttendanceInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
