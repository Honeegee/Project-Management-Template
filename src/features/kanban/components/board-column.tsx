'use client';

import { TaskWithRelations } from './task-card';
import { useDndContext, type UniqueIdentifier } from '@dnd-kit/core';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import { useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { TaskCard } from './task-card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

export interface Column {
  id: string;
  title: string;
}

export type ColumnType = 'Column';

export interface ColumnDragData {
  type: ColumnType;
  column: Column;
}

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface BoardColumnProps {
  column: Column;
  tasks: TaskWithRelations[];
  users: User[];
  isOverlay?: boolean;
}

export function BoardColumn({
  column,
  tasks,
  users,
  isOverlay
}: BoardColumnProps) {
  const tasksIds = useMemo(() => {
    return tasks.map((task) => task.id);
  }, [tasks]);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column
    } satisfies ColumnDragData,
    attributes: {
      roleDescription: `Column: ${column.title}`
    }
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform)
  };

  const variants = cva(
    'h-[calc(100vh-200px)] min-h-[500px] w-[280px] md:w-[350px] max-w-full bg-white dark:bg-slate-900/50 backdrop-blur-sm flex flex-col shrink-0 snap-center rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm',
    {
      variants: {
        dragging: {
          default: 'border-2 border-transparent',
          over: 'ring-2 ring-primary/50 opacity-90 scale-[1.02]',
          overlay: 'ring-2 ring-primary shadow-lg'
        }
      }
    }
  );

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined
      })}
    >
      <CardHeader
        className={`flex flex-row items-center justify-between border-b px-4 py-3 ${
          column.id === 'TODO'
            ? 'border-blue-100/50 bg-blue-50/80 dark:border-blue-800/30 dark:bg-blue-900/20'
            : column.id === 'IN_PROGRESS'
              ? 'border-amber-100/50 bg-amber-50/80 dark:border-amber-800/30 dark:bg-amber-900/20'
              : 'border-emerald-100/50 bg-emerald-50/80 dark:border-emerald-800/30 dark:bg-emerald-900/20'
        }`}
      >
        <h3
          className={`text-sm font-bold tracking-wide uppercase ${
            column.id === 'TODO'
              ? 'text-blue-700 dark:text-blue-300'
              : column.id === 'IN_PROGRESS'
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {column.title}
        </h3>
        <Badge
          className={`${
            column.id === 'TODO'
              ? 'bg-blue-100/70 text-blue-700 dark:bg-blue-800/40 dark:text-blue-300'
              : column.id === 'IN_PROGRESS'
                ? 'bg-amber-100/70 text-amber-700 dark:bg-amber-800/40 dark:text-amber-300'
                : 'bg-emerald-100/70 text-emerald-700 dark:bg-emerald-800/40 dark:text-emerald-300'
          }`}
        >
          {tasks.length}
        </Badge>
      </CardHeader>
      <CardContent className='flex grow flex-col gap-2 overflow-hidden p-3'>
        <ScrollArea className='h-full w-full'>
          <div className='pr-3'>
            <SortableContext items={tasksIds}>
              <div className='space-y-2.5'>
                {tasks.map((task) => (
                  <TaskCard key={task.id} task={task} users={users} />
                ))}
              </div>
            </SortableContext>

            {/* Empty state */}
            {tasks.length === 0 && (
              <div className='flex h-full min-h-[200px] flex-col items-center justify-center px-4 py-8 text-center'>
                <div className='mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-slate-300 bg-slate-200/50 dark:border-slate-700 dark:bg-slate-800/50'>
                  <svg
                    className='h-8 w-8 text-slate-400 dark:text-slate-600'
                    fill='none'
                    viewBox='0 0 24 24'
                    stroke='currentColor'
                  >
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                    />
                  </svg>
                </div>
                <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                  No tasks
                </p>
                <p className='mt-1 text-xs text-slate-500 dark:text-slate-500'>
                  Drag tasks here to get started
                </p>
              </div>
            )}
          </div>
          <ScrollBar />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function BoardContainer({ children }: { children: React.ReactNode }) {
  const dndContext = useDndContext();

  const variations = cva('pb-4 flex', {
    variants: {
      dragging: {
        default: '',
        active: 'snap-none'
      }
    }
  });

  return (
    <div className='-mx-4 w-full overflow-x-auto overflow-y-hidden px-4 md:mx-0 md:px-0'>
      <div
        className={variations({
          dragging: dndContext.active ? 'active' : 'default'
        })}
      >
        <div className='flex min-w-max flex-row items-start gap-3 md:gap-4'>
          {children}
        </div>
      </div>
    </div>
  );
}
