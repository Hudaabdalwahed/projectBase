import { normalizeApiError } from '@/api/core/error';

import { tasksResponseSchema } from '../schema/task-schema';

import type { TaskDto } from '../types/task-dto';
import type { Task } from '../types/task';
import type { TaskStatus } from '../types/task';

import { toTask } from './task-mapper';

const mockTasks: TaskDto[] = [
  {
    id: 1,
    title: 'Design Login Page',
    description: 'Create the login page UI.',
    status: 'pending',
    due_date: '2026-12-10',
  },
  {
    id: 2,
    title: 'Build Navbar',
    description: 'Implement the main navigation bar.',
    status: 'in_progress',
    due_date: '2026-12-12',
  },
  {
    id: 3,
    title: 'Create User Profile',
    description: 'Build the user profile page.',
    status: 'completed',
    due_date: '2026-12-05',
  },
];

// Get all tasks
export async function fetchTasks(signal?: AbortSignal): Promise<Task[]> {
  try {
    await delay(300, signal);

    // throw new Error('Test Api Error');

    return tasksResponseSchema.parse({ tasks: mockTasks }).tasks.map(toTask);
  } catch (cause) {
    throw normalizeApiError(cause);
  }
}

// Update task status
export async function updateTaskStatus(taskId: number, status: TaskStatus): Promise<Task> {
  try {
    await delay(300);

    const task = mockTasks.find((task) => task.id === taskId);

    if (!task) {
      throw new Error('Task not found');
    }

    task.status = status;

    return toTask(task);
  } catch (cause) {
    throw normalizeApiError(cause);
  }
}

// Simulate API delay
function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      resolve();
    }, ms);

    function cancel() {
      clearTimeout(timer);
      reject(signal?.reason);
    }

    signal?.addEventListener('abort', cancel, { once: true });
  });
}
