<script setup lang="ts">
  import { computed } from 'vue'

  import { useTasks } from '../composables/use-tasks'
  import TasksList from '../components/TaskList.vue'

  const {
    tasks,
    loading,
    fetching,
    loadError,
    statusFilter,
    filteredTasks,
    loadTasks,
    changeTaskStatus,
    updatingTaskId,
    updateError,
  } = useTasks()

  // Summary counts
  const pendingCount = computed(() => tasks.value.filter(task => task.status === 'pending').length)

  const inProgressCount = computed(
    () => tasks.value.filter(task => task.status === 'in_progress').length
  )

  const completedCount = computed(
    () => tasks.value.filter(task => task.status === 'completed').length
  )
</script>

<template>
  <section class="tasks-page" :aria-busy="fetching">
    <!-- Header -->
    <header class="page-header">
      <div>
        <span class="page-label">WORKSPACE</span>
        <h1>My Tasks</h1>
        <p>Manage and track your assigned tasks.</p>
      </div>
    </header>

    <!-- Summary Cards -->
    <div class="tasks-summary">
      <div class="summary-card">
        <div class="summary-icon total-icon">📋</div>
        <span>Total Tasks</span>
        <strong>{{ tasks.length }}</strong>
      </div>

      <div class="summary-card pending">
        <div class="summary-icon pending-icon">⏳</div>
        <span>Pending</span>
        <strong>{{ pendingCount }}</strong>
      </div>

      <div class="summary-card in-progress">
        <div class="summary-icon progress-icon">⚡️</div>
        <span>In Progress</span>
        <strong>{{ inProgressCount }}</strong>
      </div>

      <div class="summary-card completed">
        <div class="summary-icon completed-icon">✓</div>
        <span>Completed</span>
        <strong>{{ completedCount }}</strong>
      </div>
    </div>

    <!-- Tasks Content -->
    <div class="tasks-content">
      <div class="tasks-toolbar">
        <div>
          <h2>Tasks List</h2>
          <p>Here are all your assigned tasks.</p>
        </div>

        <div class="toolbar-actions">
          <div class="filter-group">
            <label for="status-filter">Status:</label>

            <select id="status-filter" v-model="statusFilter">
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <button type="button" class="refresh-button" @click="loadTasks" :disabled="fetching">
            {{ fetching ? 'Refreshing...' : 'Refresh Tasks ↻' }}
          </button>
        </div>
      </div>

      <!-- Update Error -->
      <div v-if="updateError" class="update-error" role="alert">
        Failed to update task status. Please try again.
      </div>

      <!-- Loading -->
      <div v-if="loading" class="state-message" role="status">
        <span class="loader"></span>
        <p>Loading tasks...</p>
      </div>

      <!-- Fetch Error -->
      <div v-else-if="loadError" class="state-message error-state" role="alert">
        <p>Something went wrong while loading tasks.</p>

        <button type="button" class="retry-button" @click="loadTasks">Try Again</button>
      </div>

      <!-- Empty -->
      <div v-else-if="!filteredTasks.length" class="state-message">
        <div class="empty-icon">📭</div>
        <h3>No tasks found</h3>
        <p>There are no tasks matching this status.</p>
      </div>

      <!-- Tasks List -->
      <TasksList
        v-else
        :tasks="filteredTasks"
        :updating-task-id="updatingTaskId"
        @change-status="changeTaskStatus"
      />
    </div>
  </section>
</template>

<style scoped>
  .tasks-page {
    max-width: 1100px;
    margin: 0 auto;
    padding: 32px 24px;
  }
  .page-header {
    margin-bottom: 28px;
  }

  .page-label {
    display: inline-block;
    margin-bottom: 8px;
    color: #16a34a;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1.5px;
  }

  .page-header h1 {
    font-size: 30px;
    margin: 0 0 8px;
    color: #1e293b;
  }

  .page-header p {
    margin: 0;
    color: #64748b;
    font-size: 14px;
  }

  .tasks-summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 32px;
  }

  .summary-card {
    background: white;
    padding: 20px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    gap: 9px;
    transition:
      transform 0.2s ease,
      box-shadow 0.2s ease;
  }

  .summary-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.06);
  }

  .summary-icon {
    width: 38px;
    height: 38px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    font-size: 19px;
    margin-bottom: 4px;
  }

  .total-icon {
    background: #f1f5f9;
  }

  .pending-icon {
    background: #fef3c7;
  }

  .progress-icon {
    background: #dbeafe;
  }

  .completed-icon {
    background: #dcfce7;
    color: #16a34a;
    font-weight: bold;
  }

  .summary-card span {
    color: #64748b;
    font-size: 13px;
  }

  .summary-card strong {
    font-size: 27px;
    color: #334155;
  }

  .summary-card.pending strong {
    color: #d97706;
  }

  .summary-card.in-progress strong {
    color: #2563eb;
  }

  .summary-card.completed strong {
    color: #16a34a;
  }

  .tasks-content {
    background: white;
    padding: 24px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
  }

  .tasks-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
  }

  .tasks-toolbar h2 {
    margin: 0 0 6px;
    font-size: 20px;
    color: #1e293b;
  }

  .tasks-toolbar p {
    margin: 0;
    color: #94a3b8;
    font-size: 13px;
  }

  .toolbar-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .filter-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .filter-group label {
    color: #64748b;
    font-size: 14px;
  }

  .filter-group select {
    padding: 9px 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: white;
    color: #334155;
    cursor: pointer;
    outline: none;
  }

  .filter-group select:focus {
    border-color: #16a34a;
  }

  .refresh-button,
  .retry-button {
    padding: 9px 14px;
    border: none;
    border-radius: 8px;
    background: #16a34a;
    color: white;
    cursor: pointer;
    transition: background 0.2s ease;
  }

  .refresh-button:hover,
  .retry-button:hover {
    background: #15803d;
  }

  .refresh-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .update-error {
    margin-bottom: 18px;
    padding: 12px 16px;
    border-radius: 8px;
    background: #fee2e2;
    color: #b91c1c;
    font-size: 14px;
  }

  .state-message {
    text-align: center;
    padding: 45px 15px;
    color: #64748b;
  }

  .state-message p {
    font-size: 14px;
  }

  .loader {
    display: inline-block;
    width: 30px;
    height: 30px;
    border: 3px solid #dcfce7;
    border-top-color: #16a34a;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .empty-icon {
    font-size: 35px;
    margin-bottom: 10px;
  }

  .state-message h3 {
    color: #334155;
    margin-bottom: 6px;
  }

  .error-state {
    color: #b91c1c;
  }

  @media (max-width: 800px) {
    .tasks-summary {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 600px) {
    .tasks-page {
      padding: 20px 14px;
    }

    .tasks-content {
      padding: 16px;
    }

    .tasks-toolbar {
      align-items: flex-start;
      flex-direction: column;
    }

    .toolbar-actions {
      width: 100%;
      flex-wrap: wrap;
    }

    .filter-group {
      width: 100%;
      justify-content: space-between;
    }

    .filter-group select {
      flex: 1;
      max-width: 200px;
    }
  }
</style>
