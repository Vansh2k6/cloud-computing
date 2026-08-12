import '../dashboard.css';
import type { DashboardData } from '../lib/types';
import { firstName, relativeDay, shortDate } from '../lib/format';
import { ProjectStatusChip } from '../components/StatusChip';
import {
  IconCalendar,
  IconCheck,
  IconClock,
  IconFolder,
  IconUsers,
} from '../lib/icons';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

interface DashboardPageProps {
  data: DashboardData | null;
  query: string;
}

export function DashboardPage({ data, query }: DashboardPageProps) {
  if (!data) return <DashboardSkeleton />;

  const { metrics, taskSummary, currentUser, workspace, isDemo } = data;
  const totalTasks = taskSummary.pending + taskSummary.in_progress + taskSummary.completed;

  const term = query.trim().toLowerCase();
  const projects = term
    ? data.recentProjects.filter(
        (p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term),
      )
    : data.recentProjects;

  const metricCards = [
    {
      label: 'Projects',
      value: metrics.projects,
      hint: 'Across the workspace',
      Icon: IconFolder,
    },
    {
      label: 'Pending tasks',
      value: metrics.pendingTasks,
      hint: `${taskSummary.in_progress} in progress`,
      Icon: IconClock,
    },
    {
      label: 'Completed',
      value: metrics.completedTasks,
      hint: `${totalTasks} total tasks`,
      Icon: IconCheck,
    },
    {
      label: 'Team size',
      value: metrics.teamSize,
      hint: 'Across all roles',
      Icon: IconUsers,
    },
  ];

  const segments = [
    { label: 'Pending', value: taskSummary.pending, tone: 'pending' },
    { label: 'In progress', value: taskSummary.in_progress, tone: 'progress' },
    { label: 'Completed', value: taskSummary.completed, tone: 'done' },
  ];

  return (
    <section className="page" aria-labelledby="dashboard-title">
      <header className="page-head">
        <h1 id="dashboard-title">
          {greeting()}, {firstName(currentUser.name)}
        </h1>
        <p className="page-head-sub">
          Here&rsquo;s what&rsquo;s moving in {workspace}.
        </p>
      </header>

      <div className="metrics">
        {metricCards.map(({ label, value, hint, Icon }) => (
          <article className="metric" key={label}>
            <div className="metric-top">
              <span className="metric-label">{label}</span>
              <span className="metric-icon">
                <Icon width={16} height={16} />
              </span>
            </div>
            <p className="metric-value">{value}</p>
            <p className="metric-hint">{hint}</p>
          </article>
        ))}
      </div>

      <div className="dash-grid">
        <section className="card card-table" aria-labelledby="recent-title">
          <header className="card-head">
            <h2 id="recent-title">Recent projects</h2>
            {term && (
              <span className="card-head-meta">
                {projects.length} match{projects.length === 1 ? '' : 'es'} &ldquo;{query}&rdquo;
              </span>
            )}
          </header>

          {projects.length === 0 ? (
            <div className="table-empty">
              <p className="table-empty-title">No projects match &ldquo;{query}&rdquo;.</p>
              <p className="table-empty-sub">Try a different term, or clear the search.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Project</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="deadline-col">Deadline</th>
                    <th scope="col">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => {
                    const pct = p.tasksTotal > 0 ? Math.round((p.tasksDone / p.tasksTotal) * 100) : 0;
                    return (
                      <tr key={p.id}>
                        <td>
                          <span className="project-name">{p.name}</span>
                          <span className="project-desc">{p.description}</span>
                        </td>
                        <td>
                          <ProjectStatusChip status={p.status} />
                        </td>
                        <td className="deadline-col">
                          <span className="deadline">
                            <IconCalendar width={14} height={14} />
                            <span>{shortDate(p.deadline)}</span>
                          </span>
                          <span className="deadline-relative">{relativeDay(p.deadline)}</span>
                        </td>
                        <td>
                          <div className="progress">
                            <div className="progress-track" aria-hidden="true">
                              <div
                                className="progress-fill"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="progress-label">
                              {p.tasksDone}/{p.tasksTotal}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="dash-side">
          <section className="card" aria-labelledby="status-title">
            <header className="card-head">
              <h2 id="status-title">Task status</h2>
              <span className="card-head-meta">{totalTasks} total</span>
            </header>
            <div className="status-bar" role="img" aria-label={`${totalTasks} tasks: pending ${taskSummary.pending}, in progress ${taskSummary.in_progress}, completed ${taskSummary.completed}`}>
              {segments.map((s) =>
                s.value > 0 ? (
                  <span
                    key={s.label}
                    className={`status-bar-seg status-bar-seg--${s.tone}`}
                    style={{ width: `${(s.value / totalTasks) * 100}%` }}
                  />
                ) : null,
              )}
            </div>
            <ul className="status-legend">
              {segments.map((s) => (
                <li key={s.label} className="status-legend-row">
                  <span className={`status-dot status-dot--${s.tone}`} aria-hidden="true" />
                  <span className="status-legend-label">{s.label}</span>
                  <span className="status-legend-value">{s.value}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card" aria-labelledby="team-title">
            <header className="card-head">
              <h2 id="team-title">Team</h2>
              <span className="card-head-meta">{metrics.teamSize} members</span>
            </header>
            <ul className="team-list">
              {data.team.map((m) => (
                <li key={m.id} className="team-row">
                  <span className="avatar avatar--sm">
                    {firstName(m.name).slice(0, 1)}
                    {m.name.split(' ')[1]?.[0] ?? ''}
                  </span>
                  <span className="team-row-name">{m.name}</span>
                  <span className="team-row-role">{m.role}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {isDemo && (
        <p className="demo-footnote">
          Showing synthetic sample data — connect the backend to see your real workspace.
        </p>
      )}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <section className="page" aria-busy="true" aria-label="Loading dashboard">
      <div className="page-head">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-sub" />
      </div>
      <div className="metrics">
        {[0, 1, 2, 3].map((i) => (
          <div className="skeleton skeleton-metric" key={i} />
        ))}
      </div>
      <div className="dash-grid">
        <div className="skeleton skeleton-panel" />
        <div className="dash-side">
          <div className="skeleton skeleton-panel" />
          <div className="skeleton skeleton-panel" />
        </div>
      </div>
    </section>
  );
}
