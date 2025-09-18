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

  const handleRoleChange = (checked: boolean) => {
    setRole(checked ? 'admin' : 'teacher');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-lg border bg-card p-4 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            {t('selectRole')} (Prototype)
          </h2>
          <p className="text-sm text-muted-foreground">
            Switch between Teacher and Admin views.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Label htmlFor="role-switch">{t('teacher')}</Label>
          <Switch
            id="role-switch"
            checked={role === 'admin'}
            onCheckedChange={handleRoleChange}
            aria-label="Switch between teacher and admin roles"
          />
          <Label htmlFor="role-switch">{t('admin')}</Label>
        </div>
      </div>
      {role === 'teacher' ? <TeacherDashboard /> : <AdminDashboard />}
    </div>
  );
}
