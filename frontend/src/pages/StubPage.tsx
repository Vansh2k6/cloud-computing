import type { ReactNode } from 'react';
import { EmptyState } from '../components/EmptyState';

export interface StubMeta {
  title: string;
  sub: string;
  /** Which build phase ships this surface. */
  phase: string;
  /** One line about what the real surface will contain. */
  coming: string;
  icon: ReactNode;
}

export function StubPage({ meta }: { meta: StubMeta }) {
  return (
    <section className="page" aria-labelledby="page-title">
      <header className="page-head">
        <p className="page-head-eyebrow">Phase {meta.phase} · Next up</p>
        <h1 id="page-title">{meta.title}</h1>
        <p className="page-head-sub">{meta.sub}</p>
      </header>
      <EmptyState
        icon={meta.icon}
        title={`${meta.title} ships in Phase ${meta.phase}`}
        copy={meta.coming}
        note="The shell, navigation, and routing are live now — this surface is next in the build."
      />
    </section>
  );
}
