import React from 'react';
import { Navigate, NavLink, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import ProfileSettings from './settings/ProfileSettings';
import SecuritySettings from './settings/SecuritySettings';
import AppearanceSettings from './settings/AppearanceSettings';
import DataSettings from './settings/DataSettings';

const SETTINGS_TABS = [
  { id: 'profile', label: 'Profile', component: ProfileSettings },
  { id: 'security', label: 'Password', component: SecuritySettings },
  { id: 'appearance', label: 'Appearance', component: AppearanceSettings },
  { id: 'data', label: 'Your data', component: DataSettings }
];

// Dynamic route: /settings/:tab — the open tab is part of the URL
export default function SettingsPage() {
  const { tab } = useParams();
  const activeTab = SETTINGS_TABS.find((t) => t.id === tab);

  if (!activeTab) return <Navigate to="/settings/profile" replace />;

  const TabContent = activeTab.component;

  return (
    <div className="page">
      <PageHeader title="Settings" />
      <nav className="tabs" aria-label="Settings sections">
        {SETTINGS_TABS.map((t) => (
          <NavLink key={t.id} to={`/settings/${t.id}`}>
            {t.label}
          </NavLink>
        ))}
      </nav>
      <section className="panel" aria-label={activeTab.label} style={{ maxWidth: 560 }}>
        <TabContent />
      </section>
    </div>
  );
}
