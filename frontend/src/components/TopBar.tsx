import { useEffect, useRef, useState, type RefObject } from 'react';
import type { DashboardData } from '../lib/types';
import { initials } from '../lib/format';
import { navigate } from '../lib/router';
import { IconBell, IconCheck, IconChevronDown, IconSearch, IconShield } from '../lib/icons';

interface TopBarProps {
  data: DashboardData | null;
  query: string;
  onQuery: (q: string) => void;
  /** External ref so the app can focus search via the "/" shortcut. */
  inputRef?: RefObject<HTMLInputElement | null>;
}

export function TopBar({ data, query, onQuery, inputRef }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  // Close floating panels on outside click / Escape.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const workspace = data?.workspace ?? 'Your workspace';
  const user = data?.currentUser;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2 className="topbar-workspace">{workspace}</h2>
        {data?.isDemo && (
          <span className="badge" title="Rendering synthetic sample data — the backend isn't connected yet.">
            Sample data
          </span>
        )}
      </div>

      <div className="topbar-right">
        <label className="search">
          <IconSearch width={16} height={16} />
          <span className="visually-hidden">Search projects and tasks</span>
          <input
            type="search"
            ref={inputRef}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search projects and tasks"
            aria-label="Search projects and tasks"
          />
          <kbd className="search-kbd">/</kbd>
        </label>

        <div className="topbar-pop" ref={bellRef}>
          <button
            type="button"
            className="icon-btn"
            aria-label="Notifications"
            aria-expanded={bellOpen}
            onClick={() => setBellOpen((v) => !v)}
          >
            <IconBell width={19} height={19} />
            <span className="icon-dot" aria-hidden="true" />
          </button>
          {bellOpen && (
            <div className="pop" aria-label="Notifications">
              <div className="pop-empty">
                <span className="pop-empty-icon">
                  <IconCheck width={18} height={18} />
                </span>
                <p className="pop-empty-title">You&rsquo;re all caught up</p>
                <p className="pop-empty-copy">New invites, mentions, and due dates will land here.</p>
              </div>
            </div>
          )}
        </div>

        <div className="topbar-pop" ref={menuRef}>
          <button
            type="button"
            className="user-chip"
            aria-label="Account menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="avatar">{initials(user?.name ?? 'Team member')}</span>
            <span className="user-chip-name">{user?.name ?? 'Team member'}</span>
            <IconChevronDown width={14} height={14} className="user-chip-caret" />
          </button>
          {menuOpen && (
            <div className="pop pop-account" role="menu" aria-label="Account">
              <div className="pop-account-user">
                <p className="pop-account-name">{user?.name ?? 'Team member'}</p>
                <p className="pop-account-email">{user?.email ?? 'member@workspace.example'}</p>
                <span className="chip chip-role">{user?.role ?? 'Admin'}</span>
              </div>
              <div className="pop-account-note">
                <IconShield width={15} height={15} />
                <span>Tenant isolation is enforced by the database, not the UI.</span>
              </div>
              <button
                type="button"
                className="pop-action"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('settings');
                }}
              >
                Account settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
