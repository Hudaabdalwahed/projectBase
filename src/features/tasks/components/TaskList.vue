<script setup lang="ts">
  import type { Task, TaskStatus } from '../types/task'

  defineProps<{
    tasks: Task[]
    updatingTaskId: number | null
  }>()

  const emit = defineEmits<{
    (event: 'change-status', taskId: number, status: TaskStatus): void
  }>()

  function isOverdue(task: Task): boolean {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const dueDate = new Date(`${task.dueDate}T00:00:00`)

    return task.status !== 'completed' && dueDate < today
  }

  function handleStatusChange(taskId: number, event: Event) {
    const status = (event.target as HTMLSelectElement).value as TaskStatus

    emit('change-status', taskId, status)
  }
</script>

<template>
  <div class="tasks-list">
    <article v-for="task in tasks" :key="task.id" class="task-card">
      <div class="task-header">
        <h3>{{ task.title }}</h3>

        <div class="status-group">
          <span class="status-badge" :class="task.status">
            {{ task.status.replace('_', ' ') }}
          </span>

          <span v-if="isOverdue(task)" class="overdue-badge"> Overdue </span>
        </div>
      </div>

      <p class="task-description">
        {{ task.description }}
      </p>

      <div class="task-footer">
        <span>Due Date</span>
        <time>{{ task.dueDate }}</time>
      </div>

      <div class="task-actions">
        <label :for="`status-${task.id}`">
          {{ updatingTaskId === task.id ? 'Updating...' : 'Change Status:' }}
        </label>

        <select
          :id="`status-${task.id}`"
          :value="task.status"
          :disabled="updatingTaskId !== null"
          @change="handleStatusChange(task.id, $event)"
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </article>
  </div>
</template>

<style scoped>
  .tasks-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .task-card {
    padding: 20px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    background: #fff;
    transition: box-shadow 0.2s ease;
  }

  .task-card:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  }

  .task-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }

  .task-header h3 {
    margin: 0;
    color: #1e293b;
    font-size: 17px;
  }

  .status-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .status-badge {
    padding: 5px 11px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    text-transform: capitalize;
  }

  .status-badge.pending {
    background: #fef3c7;
    color: #b45309;
  }

  .status-badge.in_progress {
    background: #dbeafe;
    color: #1d4ed8;
  }

  .status-badge.completed {
    background: #dcfce7;
    color: #15803d;
  }

  .overdue-badge {
    background: #fee2e2;
    color: #b91c1c;
    padding: 5px 11px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
  }

  .task-description {
    margin: 0 0 18px;
    color: #64748b;
    font-size: 14px;
  }

  .task-footer {
    display: flex;
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid #f1f5f9;
    color: #64748b;
    font-size: 13px;
  }

  .task-footer time {
    color: #334155;
    font-weight: 500;
  }

  .task-actions {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 16px;
  }

  .task-actions label {
    color: #475569;
    font-size: 13px;
    font-weight: 600;
  }

  .task-actions select {
    padding: 7px 12px;
    border: 1px solid #cbd5e1;
    border-radius: 7px;
    background: white;
    color: #334155;
    cursor: pointer;
  }

  .task-actions select:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: 500px) {
    .task-header {
      align-items: flex-start;
      flex-direction: column;
    }
  }
</style>
