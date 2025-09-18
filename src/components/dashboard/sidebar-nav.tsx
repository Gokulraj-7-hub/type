'use client';

import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@/components/ui/sidebar';
import { useApp } from '@/hooks/use-app';
import { useTranslation } from '@/hooks/use-translation';
import { BarChart3, Home, Settings, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function SidebarNav() {
  const { role } = useApp();
  const { t } = useTranslation();
  const pathname = usePathname();

  const teacherNav = [
    { href: '/dashboard', label: t('home'), icon: Home },
    { href: '/dashboard/attendance', label: t('attendance'), icon: UserCheck },
    { href: '/dashboard/reports', label: t('reports'), icon: BarChart3 },
    { href: '/dashboard/settings', label: t('settings'), icon: Settings },
  ];

  const adminNav = [
    { href: '/dashboard', label: t('home'), icon: Home },
    { href: '/dashboard/reports', label: t('reports'), icon: BarChart3 },
    { href: '/dashboard/settings', label: t('settings'), icon: Settings },
  ];

  const navItems = role === 'teacher' ? teacherNav : adminNav;

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href}
            tooltip={item.label}
          >
            <Link href={item.href}>
              <item.icon />
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
