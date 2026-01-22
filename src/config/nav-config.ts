import { NavItem } from '@/types';

/**
 * Navigation configuration for Pililokal MVP
 *
 * Access Control:
 * - access: { role: 'admin' } - Only visible to ADMIN users
 * - No access property - Visible to all authenticated users
 */
export const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard/kanban',
    icon: 'dashboard',
    isActive: false,
    shortcut: ['d', 'd'],
    items: []
  },
  {
    title: 'Clients',
    url: '/dashboard/clients',
    icon: 'users',
    shortcut: ['c', 'c'],
    isActive: false,
    items: []
  },
  {
    title: 'Email',
    url: '/dashboard/email',
    icon: 'email',
    isActive: false,
    items: []
  },
  {
    title: 'Calendar',
    url: '/dashboard/calendar',
    icon: 'calendar',
    isActive: false,
    items: []
  },
  {
    title: 'Assets',
    url: '/dashboard/assets',
    icon: 'folder',
    isActive: false,
    items: []
  }
];

export const adminNavItems: NavItem[] = [
  {
    title: 'User Management',
    url: '/dashboard/users',
    icon: 'users',
    isActive: false,
    access: { role: 'admin' },
    items: [],
    shortcut: ['u', 'u']
  }
];

export const accountNavItems: NavItem[] = [
  {
    title: 'Account',
    url: '#',
    icon: 'account',
    isActive: true,
    items: [
      {
        title: 'Profile',
        url: '/dashboard/profile',
        icon: 'profile',
        shortcut: ['p', 'p']
      }
    ]
  }
];
