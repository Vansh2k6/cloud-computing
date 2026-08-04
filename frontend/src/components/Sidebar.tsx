import type { RouteId } from '../lib/router';
import { navigate } from '../lib/router';
import { initials } from '../lib/format';
import {
  IconDashboard,
  IconFolder,
  IconLogo,
  IconSettings,
  IconTasks,
  IconUsers,
} from '../lib/icons';

interface NavItem {
  id: RouteId;
  label: string;
  Icon: typeof IconDashboard;
}

const NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: IconDashboard },
  { id: 'projects', label: 'Projects', Icon: IconFolder },
  { id: 'tasks', label: 'Tasks', Icon: IconTasks },
  { id: 'team', label: 'Team', Icon: IconUsers },
  { id: 'settings', label: 'Settings', Icon: IconSettings },
];

export function Sidebar({ current, userName }: { current: RouteId; userName: string }) {
  return (
    <aside className="rail" aria-label="Primary navigation">
      <button
        type="button"
        className="rail-brand"
        onClick={() => navigate('dashboard')}
        aria-label="Go to dashboard"
        data-tooltip="Dashboard"
      >
        <IconLogo width={32} height={32} />
      </button>

      <nav className="rail-nav" aria-label="Workspace">
        {NAV.map(({ id, label, Icon }) => {
          const active = current === id;
          return (
            <button
              key={id}
              type="button"
              className="rail-item"
              data-active={active || undefined}
              onClick={() => navigate(id)}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              data-tooltip={label}
            >
              <Icon width={20} height={20} />
            </button>
          );
        })}
      </nav>

      <div className="rail-foot">
        <button
          type="button"
          className="rail-avatar"
          onClick={() => navigate('settings')}
          aria-label="Open account settings"
          data-tooltip="Account"
        >
          <span>{initials(userName)}</span>
        </button>
      </div>
    </aside>
  );
}
