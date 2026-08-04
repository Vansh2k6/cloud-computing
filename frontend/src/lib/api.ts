import type { DashboardData, Member, Project, Task } from './types';
import { demoDashboard } from './demo';

const API_BASE: string = import.meta.env.VITE_API_BASE ?? 'http://localhost:3000';

async function api<T>(path: string): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { headers });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return (await res.json()) as T;
}

/**
 * Compose the dashboard from the existing tenant-scoped endpoints.
 * When the backend (or a token) isn't available, return clearly-labeled
 * synthetic sample data so the shell and dashboard remain reviewable.
 */
export async function getDashboard(): Promise<DashboardData> {
  const token = localStorage.getItem('token');
  if (!token) return demoDashboard;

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
