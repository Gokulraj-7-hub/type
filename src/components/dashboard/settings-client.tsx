'use client';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { useApp } from '@/hooks/use-app';
import { LanguageSwitcher } from '../shared/language-switcher';
import Link from 'next/link';

export function SettingsClient() {
  const { t } = useTranslation();
  const { role } = useApp();

  return (
    <Tabs defaultValue="profile" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="profile">{t('profile')}</TabsTrigger>
        <TabsTrigger value="management">{t('management')}</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>{t('userProfile')}</CardTitle>
            <CardDescription>Manage your profile information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('name')}</Label>
              <Input id="name" defaultValue="Current User" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">{t('email')}</Label>
              <Input id="email" type="email" defaultValue="user@shikshatrack.com" readOnly />
            </div>
            <div className="space-y-2">
              <Label>{t('language')}</Label>
              <div className='flex items-center gap-2'>
                <LanguageSwitcher/>
                <span className='text-sm text-muted-foreground'>Switch between English and Punjabi</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button>Save Changes</Button>
          </CardFooter>
        </Card>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>{t('changePassword')}</CardTitle>
            <CardDescription>Update your account password.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <Input id="current-password" type="password" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type="password" />
            </div>
          </CardContent>
          <CardFooter>
            <Button>Update Password</Button>
          </CardFooter>
        </Card>
      </TabsContent>
      <TabsContent value="management">
        <Card>
          <CardHeader>
            <CardTitle>{t('management')}</CardTitle>
            <CardDescription>
              {role === 'teacher'
                ? 'Manage your classes and students.'
                : 'Manage schools and districts.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {role === 'teacher' ? (
              <div className="space-y-4">
                <Button asChild>
                  <Link href="/dashboard/settings/students">
                    {t('manageClassesStudents')}
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Button>{t('manageSchools')}</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
