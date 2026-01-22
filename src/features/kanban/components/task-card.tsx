'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cva } from 'class-variance-authority';
import { IconGripVertical, IconCalendar, IconUser, IconTrash } from '@tabler/icons-react';
import { format } from 'date-fns';
import { deleteTask } from '@/lib/actions/tasks';
import { toast } from 'sonner';
import { EditTaskDialog } from './edit-task-dialog';

export interface TaskWithRelations {
  id: string;
  title: string;
  description: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  workspace: 'LVS' | 'PILILOKAL';
  dueDate: Date | null;
  createdAt: Date;
  assignee: { id: string; name: string | null; email: string } | null;
  createdBy: { id: string; name: string | null; email: string };
}

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface TaskCardProps {
  task: TaskWithRelations;
  users: User[];
  isOverlay?: boolean;
}

export type TaskType = 'Task';

export interface TaskDragData {
  type: TaskType;
  task: TaskWithRelations;
}

// Pale/light color palette for task cards (no red)
const CARD_COLORS = [
  {
    header: 'bg-purple-100 dark:bg-purple-900/40',
    border: 'border-purple-200 dark:border-purple-700/50',
    text: 'text-purple-700 dark:text-purple-300',
    hover: 'hover:bg-purple-50/50 dark:hover:bg-purple-900/20'
  },
  {
    header: 'bg-amber-100 dark:bg-amber-900/40',
    border: 'border-amber-200 dark:border-amber-700/50',
    text: 'text-amber-700 dark:text-amber-300',
    hover: 'hover:bg-amber-50/50 dark:hover:bg-amber-900/20'
  },
  {
    header: 'bg-blue-100 dark:bg-blue-900/40',
    border: 'border-blue-200 dark:border-blue-700/50',
    text: 'text-blue-700 dark:text-blue-300',
    hover: 'hover:bg-blue-50/50 dark:hover:bg-blue-900/20'
  },
  {
    header: 'bg-emerald-100 dark:bg-emerald-900/40',
    border: 'border-emerald-200 dark:border-emerald-700/50',
    text: 'text-emerald-700 dark:text-emerald-300',
    hover: 'hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20'
  },
  {
    header: 'bg-pink-100 dark:bg-pink-900/40',
    border: 'border-pink-200 dark:border-pink-700/50',
    text: 'text-pink-700 dark:text-pink-300',
    hover: 'hover:bg-pink-50/50 dark:hover:bg-pink-900/20'
  },
  {
    header: 'bg-indigo-100 dark:bg-indigo-900/40',
    border: 'border-indigo-200 dark:border-indigo-700/50',
    text: 'text-indigo-700 dark:text-indigo-300',
    hover: 'hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20'
  },
  {
    header: 'bg-teal-100 dark:bg-teal-900/40',
    border: 'border-teal-200 dark:border-teal-700/50',
    text: 'text-teal-700 dark:text-teal-300',
    hover: 'hover:bg-teal-50/50 dark:hover:bg-teal-900/20'
  },
  {
    header: 'bg-cyan-100 dark:bg-cyan-900/40',
    border: 'border-cyan-200 dark:border-cyan-700/50',
    text: 'text-cyan-700 dark:text-cyan-300',
    hover: 'hover:bg-cyan-50/50 dark:hover:bg-cyan-900/20'
  },
  {
    header: 'bg-lime-100 dark:bg-lime-900/40',
    border: 'border-lime-200 dark:border-lime-700/50',
    text: 'text-lime-700 dark:text-lime-300',
    hover: 'hover:bg-lime-50/50 dark:hover:bg-lime-900/20'
  },
  {
    header: 'bg-violet-100 dark:bg-violet-900/40',
    border: 'border-violet-200 dark:border-violet-700/50',
    text: 'text-violet-700 dark:text-violet-300',
    hover: 'hover:bg-violet-50/50 dark:hover:bg-violet-900/20'
  }
];

// Generate consistent color based on task ID
function getCardColor(taskId: string) {
  let hash = 0;
  for (let i = 0; i < taskId.length; i++) {
    hash = taskId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return CARD_COLORS[Math.abs(hash) % CARD_COLORS.length];
}

export function TaskCard({ task, users, isOverlay }: TaskCardProps) {
  const [showEdit, setShowEdit] = useState(false);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task
    } satisfies TaskDragData,
    attributes: {
      roleDescription: 'Task'
    }
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform)
  };

  const colorScheme = getCardColor(task.id);

  const variants = cva(
    'group cursor-pointer transition-all duration-200 bg-white dark:bg-slate-900 rounded-lg overflow-hidden shadow-sm hover:shadow-md border-2',
    {
      variants: {
        dragging: {
          over: 'opacity-40 scale-95',
          overlay: 'shadow-2xl scale-105 rotate-2 z-50'
        }
      }
    }
  );

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this task?')) return;
    try {
      await deleteTask(task.id);
      toast.success('Task deleted');
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';
  const isDueSoon = task.dueDate && !isOverdue && task.status !== 'DONE' && 
    new Date(task.dueDate).getTime() - new Date().getTime() < 3 * 24 * 60 * 60 * 1000;

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`
          ${variants({
            dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined
          })}
          ${colorScheme.border}
          ${colorScheme.hover}
        `}
        onClick={() => setShowEdit(true)}
      >
        {/* Colored Header Bar */}
        <div className={`${colorScheme.header} h-8 relative flex items-center justify-between px-2`}>
          {/* Drag Handle */}
          <Button
            variant='ghost'
            {...attributes}
            {...listeners}
            className={`h-6 w-6 p-0 cursor-grab ${colorScheme.text} hover:bg-black/10 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity`}
            onClick={(e) => e.stopPropagation()}
          >
            <span className='sr-only'>Move task</span>
            <IconGripVertical className='h-4 w-4' />
          </Button>

          {/* Delete Button */}
          <Button
            variant='ghost'
            size='icon'
            className={`h-6 w-6 p-0 ${colorScheme.text} hover:bg-black/10 dark:hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity ml-auto`}
            onClick={handleDelete}
          >
            <IconTrash className='h-3.5 w-3.5' />
          </Button>
        </div>

        {/* Content Area */}
        <div className='p-3 space-y-2'>
          {/* Status Badges */}
          {(isOverdue || isDueSoon) && (
            <div className='flex gap-1'>
              {isOverdue && (
                <Badge variant='destructive' className='text-[9px] px-1.5 py-0 h-4 font-semibold'>
                  OVERDUE
                </Badge>
              )}
              {isDueSoon && !isOverdue && (
                <Badge className='text-[9px] px-1.5 py-0 h-4 font-semibold bg-orange-500 hover:bg-orange-600 border-0 text-white'>
                  DUE SOON
                </Badge>
              )}
            </div>
          )}

          {/* Task Title */}
          <h4 className='font-semibold text-sm leading-tight text-slate-900 dark:text-slate-100'>
            {task.title}
          </h4>

          {/* Description */}
          {task.description && (
            <p className='text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2'>
              {task.description}
            </p>
          )}

          {/* Metadata */}
          {(task.assignee || task.dueDate) && (
            <div className='flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 mt-2 border-t border-slate-200 dark:border-slate-700'>
              {task.assignee && (
                <div className='flex items-center gap-1'>
                  <IconUser className='h-3 w-3' />
                  <span className='truncate max-w-[100px] font-medium'>
                    {task.assignee.name?.split(' ')[0] || task.assignee.email.split('@')[0]}
                  </span>
                </div>
              )}
              
              {task.dueDate && (
                <div className={`flex items-center gap-1 ml-auto ${
                  isOverdue ? 'text-red-600 dark:text-red-400 font-bold' : 
                  isDueSoon ? 'text-orange-600 dark:text-orange-400 font-bold' : ''
                }`}>
                  <IconCalendar className='h-3 w-3' />
                  <span className='text-[10px]'>{format(new Date(task.dueDate), 'MMM d')}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showEdit && (
        <EditTaskDialog
          task={task}
          users={users}
          open={showEdit}
          onOpenChange={setShowEdit}
        />
      )}
    </>
  );
}
