import type { TaskStatus } from './task';

export interface TaskDto {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  due_date: string;
}

export interface TasksResponseDto {
  tasks: TaskDto[];
}
