'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useApp } from '@/hooks/use-app';
import type { UserRole } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '../shared/logo';
import { useTranslation } from '@/hooks/use-translation';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export function LoginForm() {
  const router = useRouter();
  const { setRole } = useApp();
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  function onSubmit(role: UserRole) {
    // Manually trigger validation
    form.trigger().then((isValid) => {
      if (isValid) {
        setRole(role);
        toast({
          title: 'Login Successful',
          description: `Welcome! Redirecting to ${role} dashboard...`,
        });
        router.push('/dashboard');
      }
    });
  }

  return (
    <Card className="shadow-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
          <Logo />
        </div>
        <CardTitle className="text-2xl font-bold tracking-tight">
          {t('shikshaAttendanceSystem')}
        </CardTitle>
        <CardDescription>{t('login')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('email')}</FormLabel>
                  <FormControl>
                    <Input placeholder="your.email@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('password')}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 gap-4">
              <Button type="button" onClick={() => onSubmit('teacher')} variant="outline">
                {t('login')} as {t('teacher')}
              </Button>
              <Button type="button" onClick={() => onSubmit('admin')}>
                {t('login')} as {t('admin')}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
