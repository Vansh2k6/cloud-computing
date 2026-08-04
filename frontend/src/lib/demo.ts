import type { DashboardData, Member, Project, TaskSummary } from './types';

/**
 * SYNTHETIC SAMPLE DATA — clearly labeled in the UI via `isDemo`.
 * Rendered only when the backend isn't reachable yet, so the app shell and
 * dashboard can be built and reviewed before the API is wired. Every value
 * here is illustrative; nothing is a real claim about a real tenant.
 */

function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString();
}

const team: Member[] = [
  { id: 'u-alice', name: 'Alice Chen', email: 'alice@halcyon.example', role: 'Admin' },
  { id: 'u-marcus', name: 'Marcus Webb', email: 'marcus@halcyon.example', role: 'Manager' },
  { id: 'u-priya', name: 'Priya Nair', email: 'priya@halcyon.example', role: 'Employee' },
  { id: 'u-tomas', name: 'Tomás Ruiz', email: 'tomas@halcyon.example', role: 'Employee' },
];

const recentProjects: Project[] = [
  {
    id: 'p-1',
    name: 'Website Redesign',
    description: 'Rebuild marketing site around the new brand system.',
    status: 'active',
    deadline: daysFromNow(12),
    tasksTotal: 14,
    tasksDone: 9,
  },
  {
    id: 'p-2',
    name: 'Mobile App MVP',
    description: 'First public release of the iOS + Android client.',
    status: 'active',
    deadline: daysFromNow(34),
    tasksTotal: 22,
    tasksDone: 7,
  },
  {
    id: 'p-3',
    name: 'Q3 Marketing Campaign',
    description: 'Launch push across paid, email, and events.',
    status: 'active',
    deadline: daysFromNow(5),
    tasksTotal: 9,
    tasksDone: 3,
  },
  {
    id: 'p-4',
    name: 'Billing Portal',
    description: 'Self-serve invoicing and plan management.',
    status: 'completed',
    deadline: daysFromNow(-6),
    tasksTotal: 18,
    tasksDone: 18,
  },
  {
    id: 'p-5',
    name: 'Analytics Dashboard v1',
    description: 'Core metrics views for workspace leads.',
    status: 'archived',
    deadline: daysFromNow(-30),
    tasksTotal: 16,
    tasksDone: 12,
  },
];

const taskSummary: TaskSummary = {
  pending: 12,
  in_progress: 7,
  completed: 24,
};

export const demoDashboard: DashboardData = {
  workspace: 'Halcyon Labs',
  currentUser: team[0],
  metrics: {
    projects: 6,
    pendingTasks: taskSummary.pending,
    completedTasks: taskSummary.completed,
    teamSize: team.length,
  },
  recentProjects,
  taskSummary,
  team,
  isDemo: true,
};
