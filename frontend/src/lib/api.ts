import type {
  DashboardData,
  Member,
  Priority,
  Project,
  ProjectStatus,
  Subtask,
  Task,
  TaskStatus,
} from './types';
import { demoDashboard, demoStore, demoTaskSummary } from './demo';

const API_BASE: string = import.meta.env.VITE_API_BASE ?? 'http://localhost:3000';

async function api<T>(path: string): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { headers });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return (await res.json()) as T;
}

async function apiMutate<T>(path: string, method: 'POST' | 'PUT' | 'DELETE', body?: unknown): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return (await res.json()) as T;
}

/** Small latency so loading/saving states stay visible in demo mode. */
function delay<T>(fn: () => T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(fn()), 320));
}

/**
 * Compose the dashboard from the existing tenant-scoped endpoints.
 * When the backend (or a token) isn't available, return clearly-labeled
 * synthetic sample data so the shell and dashboard remain reviewable.
 */
export interface ProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string | null;
}

/**
 * Tenant-scoped project CRUD. With no token (or an unreachable backend) it
 * operates on the clearly-labeled demo store; reads fall back to demo, writes
 * surface errors so the UI never silently drops a save.
 */
export async function getProjects(): Promise<Project[]> {
  if (!localStorage.getItem('token')) return delay(() => [...demoStore.projects]);
  try {
    const rows = await api<Project[]>('/api/projects');
    // The Projects page computes progress from tasks; the list endpoint has no
    // task join, so default the counters (Phase 5 will compose them properly).
    return rows.map((p) => ({ ...p, tasksTotal: 0, tasksDone: 0 }));
  } catch {
    return [...demoStore.projects];
  }
}

export async function createProject(input: ProjectInput): Promise<Project> {
  if (!localStorage.getItem('token')) {
    return delay(() => {
      const project: Project = {
        id: `p-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
        tasksTotal: 0,
        tasksDone: 0,
      };
      demoStore.projects.unshift(project);
      return project;
    });
  }
  return apiMutate<Project>('/api/projects', 'POST', input);
}

export async function updateProject(id: string, input: ProjectInput): Promise<Project> {
  if (!localStorage.getItem('token')) {
    return delay(() => {
      const found = demoStore.projects.find((p) => p.id === id);
      if (!found) throw new Error('Project not found');
      Object.assign(found, input);
      return { ...found };
    });
  }
  return apiMutate<Project>(`/api/projects/${id}`, 'PUT', input);
}

export async function deleteProject(id: string): Promise<void> {
  if (!localStorage.getItem('token')) {
    return delay(() => {
      const index = demoStore.projects.findIndex((p) => p.id === id);
      if (index === -1) throw new Error('Project not found');
      demoStore.projects.splice(index, 1);
    });
  }
  await apiMutate<{ message: string }>(`/api/projects/${id}`, 'DELETE');
}

export async function getDashboard(): Promise<DashboardData> {
  const token = localStorage.getItem('token');
  if (!token) {
    // Recompute from the live store so mutations on the Projects/Tasks pages
    // are reflected on the dashboard too.
    const summary = demoTaskSummary();
    return {
      ...demoDashboard,
      metrics: {
        ...demoDashboard.metrics,
        projects: demoStore.projects.length,
        pendingTasks: summary.pending,
        completedTasks: summary.completed,
      },
      taskSummary: summary,
    };
  }

  try {
    const [projects, tasks, users] = await Promise.all([
      api<Project[]>('/api/projects'),
      api<Task[]>('/api/tasks'),
      api<Member[]>('/api/users'),
    ]);

    const pending = tasks.filter((t) => t.status === 'pending').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.length - pending - completed;

    const recentProjects: Project[] = projects.slice(0, 5).map((p) => {
      const related = tasks.filter((t) => t.project_id === p.id);
      return {
        ...p,
        tasksTotal: related.length,
        tasksDone: related.filter((t) => t.status === 'completed').length,
      };
    });

    return {
      workspace: 'Your workspace',
      currentUser: { id: '', name: 'Team member', email: '', role: 'Admin' },
      metrics: {
        projects: projects.length,
        pendingTasks: pending,
        completedTasks: completed,
        teamSize: users.length,
      },
      recentProjects,
      taskSummary: { pending, in_progress: inProgress, completed },
      team: users,
      isDemo: false,
    };
  } catch {
    return { ...demoDashboard, isDemo: true };
  }
}

/* ============================================================
   Tasks — tenant-scoped CRUD + demo subtask ops
   ============================================================ */

export interface TaskInput {
  name: string;
  project_id: string;
  assigned_to: string | null;
  priority: Priority;
  deadline: string | null;
  status: TaskStatus;
  /** Demo-layer extras; the backend accepts and ignores unknown fields for now. */
  subtasks: Subtask[];
  labels: string[];
  estimate: number | null;
}

export type TaskPatch = Partial<TaskInput>;

/** Demo tasks always carry the full shape; backend rows need the extras defaulted. */
function withExtras(t: Task): Task {
  return { ...t, subtasks: [], labels: [], estimate: null };
}

export async function getTasks(): Promise<Task[]> {
  if (!localStorage.getItem('token')) return delay(() => [...demoStore.tasks]);
  try {
    const rows = await api<Task[]>('/api/tasks');
    return rows.map(withExtras);
  } catch {
    return [...demoStore.tasks];
  }
}

export async function createTask(input: TaskInput): Promise<Task> {
  if (!localStorage.getItem('token')) {
    return delay(() => {
      const task: Task = {
        id: `t-${crypto.randomUUID().slice(0, 8)}`,
        ...input,
      };
      demoStore.tasks.unshift(task);
      return task;
    });
  }
  return apiMutate<Task>('/api/tasks', 'POST', input);
}

export async function updateTask(id: string, patch: TaskPatch): Promise<Task> {
  if (!localStorage.getItem('token')) {
    return delay(() => {
      const found = demoStore.tasks.find((t) => t.id === id);
      if (!found) throw new Error('Task not found');
      Object.assign(found, patch);
      return { ...found };
    });
  }
  return apiMutate<Task>(`/api/tasks/${id}`, 'PUT', patch);
}

export async function deleteTask(id: string): Promise<void> {
  if (!localStorage.getItem('token')) {
    return delay(() => {
      const index = demoStore.tasks.findIndex((t) => t.id === id);
      if (index === -1) throw new Error('Task not found');
      demoStore.tasks.splice(index, 1);
    });
  }
  await apiMutate<{ message: string }>(`/api/tasks/${id}`, 'DELETE');
}

/** Toggle one subtask inside a task (demo store; backend wiring lands in Phase 5). */
export async function toggleSubtask(taskId: string, subtaskId: string): Promise<void> {
  if (localStorage.getItem('token')) {
    throw new Error('Subtasks sync with the backend in Phase 5');
  }
  return delay(() => {
    const task = demoStore.tasks.find((t) => t.id === taskId);
    const item = task?.subtasks.find((s) => s.id === subtaskId);
    if (!item) throw new Error('Subtask not found');
    item.done = !item.done;
  });
}

/** Append a subtask to a task (demo store; backend wiring lands in Phase 5). */
export async function addSubtask(taskId: string, title: string): Promise<void> {
  if (localStorage.getItem('token')) {
    throw new Error('Subtasks sync with the backend in Phase 5');
  }
  return delay(() => {
    const task = demoStore.tasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Task not found');
    task.subtasks.push({ id: `s-${crypto.randomUUID().slice(0, 8)}`, title, done: false });
  });
}
