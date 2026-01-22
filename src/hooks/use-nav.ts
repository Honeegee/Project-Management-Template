'use client';

/**
 * Hook for filtering navigation items based on user role
 * Uses NextAuth session for role-based access control
 */

import { useMemo } from 'react';
import { useSession } from 'next-auth/react';
import type { NavItem } from '@/types';

/**
 * Hook to filter navigation items based on user role
 *
 * @param items - Array of navigation items to filter
 * @returns Filtered items based on user role
 */
export function useFilteredNavItems(items: NavItem[]) {
  const { data: session } = useSession();

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        // No access restrictions - show to all
        if (!item.access) {
          return true;
        }

        // Check if admin only
        if (item.access.role === 'admin' && session?.user?.role !== 'ADMIN') {
          return false;
        }

        return true;
      })
      .map((item) => {
        // Recursively filter child items
        if (item.items && item.items.length > 0) {
          const filteredChildren = item.items.filter((childItem) => {
            if (!childItem.access) {
              return true;
            }

            if (childItem.access.role === 'admin' && session?.user?.role !== 'ADMIN') {
              return false;
            }

            return true;
          });

          return {
            ...item,
            items: filteredChildren
          };
        }

        return item;
      });
  }, [items, session?.user?.role]);

  return filteredItems;
}
