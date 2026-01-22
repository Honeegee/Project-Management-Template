'use client';

import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  UniqueIdentifier,
  Announcements
} from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { BoardColumn, BoardContainer, Column } from './board-column';
import { TaskCard, TaskWithRelations } from './task-card';
import { updateTaskStatus } from '@/lib/actions/tasks';
import { toast } from 'sonner';

type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface KanbanBoardProps {
  tasks: TaskWithRelations[];
  users: User[];
  workspace: 'LVS' | 'PILILOKAL';
}

const columns: Column[] = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'DONE', title: 'Done' }
];

export function KanbanBoard({
  tasks: initialTasks,
  users,
  workspace: _workspace
}: KanbanBoardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeTask, setActiveTask] = useState<TaskWithRelations | null>(null);
  const pickedUpTaskColumn = useRef<Status>('TODO');
  const originalTaskState = useRef<Map<string, Status>>(new Map());

  // Sync local state with prop changes for auto-reload
  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const columnsId = useMemo(() => columns.map((col) => col.id), []);

  const sensors = useSensors(useSensor(MouseSensor), useSensor(TouchSensor));

  const getDraggingTaskData = useCallback(
    (taskId: UniqueIdentifier, columnId: Status) => {
      const tasksInColumn = tasks.filter((task) => task.status === columnId);
      const taskPosition = tasksInColumn.findIndex(
        (task) => task.id === taskId
      );
      const column = columns.find((col) => col.id === columnId);
      return { tasksInColumn, taskPosition, column };
    },
    [tasks]
  );

  const announcements: Announcements = {
    onDragStart({ active }) {
      const task = tasks.find((t) => t.id === active.id);
      if (task) {
        pickedUpTaskColumn.current = task.status;
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          active.id,
          task.status
        );
        return `Picked up Task ${task.title} at position: ${taskPosition + 1} of ${tasksInColumn.length} in column ${column?.title}`;
      }
    },
    onDragOver({ active, over }) {
      if (!over) return;
      const activeTask = tasks.find((t) => t.id === active.id);
      const overTask = tasks.find((t) => t.id === over.id);

      if (activeTask && overTask) {
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          over.id,
          overTask.status
        );
        if (overTask.status !== pickedUpTaskColumn.current) {
          return `Task ${activeTask.title} was moved over column ${column?.title} in position ${taskPosition + 1} of ${tasksInColumn.length}`;
        }
        return `Task was moved over position ${taskPosition + 1} of ${tasksInColumn.length} in column ${column?.title}`;
      }
    },
    onDragEnd({ active, over }) {
      if (!over) {
        pickedUpTaskColumn.current = 'TODO';
        return;
      }
      const activeTask = tasks.find((t) => t.id === active.id);
      const overTask = tasks.find((t) => t.id === over.id);

      if (activeTask && overTask) {
        const { tasksInColumn, taskPosition, column } = getDraggingTaskData(
          over.id,
          overTask.status
        );
        if (overTask.status !== pickedUpTaskColumn.current) {
          return `Task was dropped into column ${column?.title} in position ${taskPosition + 1} of ${tasksInColumn.length}`;
        }
        return `Task was dropped into position ${taskPosition + 1} of ${tasksInColumn.length} in column ${column?.title}`;
      }
      pickedUpTaskColumn.current = 'TODO';
    },
    onDragCancel() {
      pickedUpTaskColumn.current = 'TODO';
      return `Dragging cancelled.`;
    }
  };

  const onDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event;
      const task = tasks.find((t) => t.id === active.id);
      if (task) {
        setActiveTask(task);
        // Store original state for potential revert
        originalTaskState.current.set(task.id, task.status);
      }
    },
    [tasks]
  );

  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null);
      const { active, over } = event;
      const activeId = active.id as string;

      // Get the ORIGINAL status before any drag operations (stored in onDragStart)
      const originalStatus = originalTaskState.current.get(activeId);

      if (!over || !originalStatus) {
        // Dropped outside or no original state - revert to original
        if (originalStatus) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === activeId ? { ...t, status: originalStatus } : t
            )
          );
        }
        originalTaskState.current.clear();
        return;
      }

      const overId = over.id as string;

      // Determine the target status
      let newStatus: Status;
      const isOverColumn = columns.some((col) => col.id === overId);

      if (isOverColumn) {
        newStatus = overId as Status;
      } else {
        // Dropped on a task - use the column of that task
        const overTask = tasks.find((t) => t.id === overId);
        if (!overTask) {
          // Revert if can't determine target
          setTasks((prev) =>
            prev.map((t) =>
              t.id === activeId ? { ...t, status: originalStatus } : t
            )
          );
          originalTaskState.current.clear();
          return;
        }
        newStatus = overTask.status;
      }

      // Compare with ORIGINAL status, not current state (which was changed by onDragOver)
      if (newStatus !== originalStatus) {
        // State is already updated by onDragOver, just persist to database
        updateTaskStatus(activeId, newStatus)
          .then((result) => {
            if (result.success) {
              toast.success('Task status updated');
            } else {
              // Revert on error
              setTasks((prev) =>
                prev.map((t) =>
                  t.id === activeId ? { ...t, status: originalStatus } : t
                )
              );
              console.error('Failed to update task:', result.error);
              toast.error(`Failed to update task: ${result.error}`);
            }
          })
          .catch((error) => {
            // Handle unexpected errors (network, etc.)
            setTasks((prev) =>
              prev.map((t) =>
                t.id === activeId ? { ...t, status: originalStatus } : t
              )
            );
            console.error('Unexpected error:', error);
            toast.error('Failed to update task');
          });
      }

      originalTaskState.current.clear();
    },
    [tasks]
  );

  const onDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      if (activeId === overId) return;

      const activeTask = tasks.find((t) => t.id === activeId);
      if (!activeTask) return;

      // Check if over a column
      const isOverColumn = columns.some((col) => col.id === overId);

      if (isOverColumn) {
        const newStatus = overId as Status;
        if (activeTask.status !== newStatus) {
          setTasks((prev) =>
            prev.map((t) =>
              t.id === activeId ? { ...t, status: newStatus } : t
            )
          );
        }
        return;
      }

      // Over another task
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask && activeTask.status !== overTask.status) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeId ? { ...t, status: overTask.status } : t
          )
        );
      }
    },
    [tasks]
  );

  const onDragCancel = useCallback(() => {
    // Revert any visual changes made during dragging
    setTasks((prev) => {
      const newTasks = [...prev];
      let changed = false;

      for (const task of newTasks) {
        const originalStatus = originalTaskState.current.get(task.id);
        if (originalStatus && task.status !== originalStatus) {
          task.status = originalStatus;
          changed = true;
        }
      }

      return changed ? newTasks : prev;
    });

    // Clear the stored original states
    originalTaskState.current.clear();
    setActiveTask(null);
    pickedUpTaskColumn.current = 'TODO';
  }, []);

  return (
    <DndContext
      accessibility={{ announcements }}
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
      onDragCancel={onDragCancel}
    >
      <BoardContainer>
        <SortableContext items={columnsId}>
          {columns.map((col) => (
            <BoardColumn
              key={col.id}
              column={col}
              tasks={tasks.filter((task) => task.status === col.id)}
              users={users}
            />
          ))}
        </SortableContext>
      </BoardContainer>

      {typeof window !== 'undefined' &&
        createPortal(
          <DragOverlay>
            {activeTask && (
              <TaskCard task={activeTask} users={users} isOverlay />
            )}
          </DragOverlay>,
          document.body
        )}
    </DndContext>
  );
}
