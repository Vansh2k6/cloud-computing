import type { ProjectStatus, Role } from '../lib/types';

const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  active: 'Active',
  completed: 'Completed',
  archived: 'Archived',
};

export function ProjectStatusChip({ status }: { status: ProjectStatus }) {
  return (
    <span className={`chip chip-project chip-project--${status}`}>
      <span className="chip-dot" aria-hidden="true" />
      {PROJECT_STATUS_LABEL[status]}
    </span>
  );
}

const ROLE_TONE: Record<Role, string> = {
  Admin: 'admin',
  Manager: 'manager',
  Employee: 'employee',
};

export function RoleChip({ role }: { role: Role }) {
  return <span className={`chip chip-role chip-role--${ROLE_TONE[role]}`}>{role}</span>;
}
