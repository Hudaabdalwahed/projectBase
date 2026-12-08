import type { Task } from '../types/task';
import type { TaskDto } from '../types/task-dto';

export function toTask(dto: TaskDto): Task {
  return {
    id: dto.id,
    title: dto.title,
    description: dto.description,
    status: dto.status,
    dueDate: dto.due_date,
  };
}
