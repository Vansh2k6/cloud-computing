export type Role = 'Admin' | 'Manager' | 'Employee';

export type ProjectStatus = 'active' | 'completed' | 'archived';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export type Priority = 'low' | 'medium' | 'high';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  deadline: string | null;
  /** Optional progress — populated by the dashboard's real composition. */
  tasksTotal: number;
  tasksDone: number;
}

export interface Task {
  id: string;
  project_id: string;
  assigned_to: string | null;
  name: string;
  priority: Priority;
  deadline: string | null;
  status: TaskStatus;
  /** Demo-layer extras. The backend has no columns for these yet; Phase 5
   * maps them (subtasks/labels/estimate default empty for real rows). */
  subtasks: Subtask[];
  labels: string[];
  estimate: number | null;
}

export interface TaskSummary {
  pending: number;
  in_progress: number;
  completed: number;
}

export interface DashboardData {
  workspace: string;
  currentUser: Member;
  metrics: {
    projects: number;
    pendingTasks: number;
    completedTasks: number;
    teamSize: number;
  };
  recentProjects: Project[];
  taskSummary: TaskSummary;
  team: Member[];
  /** True when the UI is rendering synthetic sample data instead of live API data. */
  isDemo: boolean;
}
