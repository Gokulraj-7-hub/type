'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import { generateAttendanceInsights } from '@/ai/flows/generate-attendance-insights';
import { students } from '@/lib/data';
import { Loader2, Sparkles } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

export function GenerateInsights() {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { t } = useTranslation();

  const handleGenerate = async () => {
    setIsLoading(true);
    setInsights('');
    setIsDialogOpen(true);

    try {
      const attendanceData = JSON.stringify(students.map(s => ({ name: s.name, attendance_percentage: s.attendance, last_seen: s.lastSeen })));
      const result = await generateAttendanceInsights({
        attendanceData: attendanceData,
        schoolName: 'ShikshaTrack Public School',
      });
      setInsights(result.insights);
    } catch (error) {
      console.error('Error generating insights:', error);
      setInsights('Failed to generate insights. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="text-accent h-5 w-5" />
                {t('attendanceAnalysis')}
              </CardTitle>
              <CardDescription>
                Use AI to get actionable insights from attendance data.
              </CardDescription>
            </div>
            <Button onClick={handleGenerate} disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('generatingInsights')}
                </>
              ) : (
                t('generateInsights')
              )}
            </Button>
          </div>
        </CardHeader>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>{t('attendanceAnalysis')}</DialogTitle>
            <DialogDescription>
              AI-generated insights based on the latest attendance data.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh] rounded-md border p-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: insights }}/>
            )}
          </ScrollArea>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {t('close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
