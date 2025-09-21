'use client';

import { useApp } from '@/hooks/use-app';
import { TeacherDashboard } from './teacher-dashboard';
import { AdminDashboard } from './admin-dashboard';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTranslation } from '@/hooks/use-translation';
import type { UserRole } from '@/lib/types';

export function DashboardClient() {
  const { role, setRole } = useApp();
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {role === 'teacher' ? <TeacherDashboard /> : <AdminDashboard />}
    </div>
  );
}
