import { z } from 'zod';

export const taskDtoSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  status: z.enum(['pending', 'in_progress', 'completed']),
  due_date: z.iso.date(),
});

export const tasksResponseSchema = z.object({
  tasks: z.array(taskDtoSchema),
});
