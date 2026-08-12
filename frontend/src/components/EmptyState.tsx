import type { ReactNode } from 'react';
import { IconArrowRight } from '../lib/icons';
import { navigate, type RouteId } from '../lib/router';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  copy: string;
  note?: string;
  /** Override the default “Back to dashboard” action label. */
  ctaLabel?: string;
  /** Where the CTA navigates. Defaults to the dashboard. */
  ctaTo?: RouteId;
}

export function EmptyState({ icon, title, copy, note, ctaLabel, ctaTo = 'dashboard' }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h2 className="empty-state-title">{title}</h2>
      <p className="empty-state-copy">{copy}</p>
      {note && <p className="empty-state-note">{note}</p>}
      <button type="button" className="btn btn-ghost" onClick={() => navigate(ctaTo)}>
        {ctaLabel ?? 'Back to dashboard'}
        <IconArrowRight width={15} height={15} />
      </button>
    </div>
  );
}
