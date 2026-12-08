import { computed, ref } from 'vue';

import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';

import { fetchTasks, updateTaskStatus } from '../api/task-api';

import type { Task } from '../types/task';
import type { TaskStatus } from '../types/task';

export function useTasks() {
  const queryClient = useQueryClient();

  const statusFilter = ref<TaskStatus | 'all'>('all');

  // Fetch tasks
  const query = useQuery({
    queryKey: ['tasks'],
    queryFn: ({ signal }) => fetchTasks(signal),
  });

  // Update task status
  const mutation = useMutation({
    mutationFn: (variables: { taskId: number; status: TaskStatus }) => {
      return updateTaskStatus(variables.taskId, variables.status);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['tasks'],
      });
    },
  });

  // Get tasks
  const tasks = computed<Task[]>(() => {
    return query.data.value ?? [];
  });

  // Filter tasks
  const filteredTasks = computed(() => {
    if (statusFilter.value === 'all') {
      return tasks.value;
    }

    return tasks.value.filter((task) => {
      return task.status === statusFilter.value;
    });
  });

  // Refresh tasks
  async function loadTasks() {
    await query.refetch();
  }

  // Change task status
  function changeTaskStatus(taskId: number, status: TaskStatus) {
    if (mutation.isPending.value) {
      return;
    }

    mutation.mutate({
      taskId,
      status,
    });
  }

  // Currently updating task ID
  const updatingTaskId = computed<number | null>(() => {
    if (!mutation.isPending.value) {
      return null;
    }

    return mutation.variables.value?.taskId ?? null;
  });

  return {
    tasks,
    loading: query.isLoading,
    fetching: query.isFetching,
    loadError: query.isError,

    statusFilter,
    filteredTasks,
    loadTasks,

    // Mutation
    changeTaskStatus,
    updating: mutation.isPending,
    updatingTaskId,
    updateError: mutation.isError,
  };
}
