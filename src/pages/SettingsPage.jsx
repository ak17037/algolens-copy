import React, { useState } from 'react';
import {
  User,
  Link2,
  Key,
  Bell,
  Sliders,
  Shield,
  Trash2,
  RefreshCw,
  Check,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  Sparkles,
  Download,
  Terminal,
  Laptop,
  Radio,
  Zap,
  Plus,
  X,
  Code2,
  TrendingUp,
  Target
} from 'lucide-react';

import {
  CODING_PLATFORMS,
  getStoredConnections,
  saveStoredConnections,
  testAndFetchPlatform,
  recalculateProfileFromConnections,
  getStoredApiKeys,
  saveStoredApiKeys,
  generateNewApiKey,
  getStoredWebhooks,
  saveStoredWebhooks,
  getStoredNotifications,
  saveStoredNotifications,
  getStoredPreferences,
  saveStoredPreferences
} from '../data/platformService';

export default function SettingsPage({ profile, onUpdateProfile, onNavigate: _onNavigate }) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('platforms');

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: profile?.name || 'Arjun Kumar',
    handle: profile?.handle || 'ak123',
    email: profile?.email || 'arjun.kumar@algolens.dev',
    bio: profile?.bio || 'Competitive Programmer grinding towards FAANG & Candidate Master.',
    location: profile?.location || 'New Delhi, India',
    college: profile?.college || 'Delhi Technological University (DTU)',
    targetSolved: profile?.targetSolved || 500,
    weeklyVelocity: profile?.weeklyGrowth || 22,
    primaryLanguage: profile?.primaryLanguage || 'C++20',
    avatarInitials: profile?.avatar || 'AK',
    avatarColor: profile?.avatarColor || '#4F46E5',
    targetRoles: profile?.targetRoles || ['faang', 'fintech']
  });

  // Platform Connections State
  const [connections, setConnections] = useState(() => getStoredConnections(profile?.id || 'arjun'));
  const [fetchingPlatformId, setFetchingPlatformId] = useState(null);
  const [activePayloadModal, setActivePayloadModal] = useState(null);
  const [syncingAll, setSyncingAll] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState('');

  // API Keys & Webhooks State
  const [apiKeys, setApiKeys] = useState(() => getStoredApiKeys(profile?.id || 'arjun'));
  const [webhooks, setWebhooks] = useState(() => getStoredWebhooks(profile?.id || 'arjun'));
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScopes, setNewKeyScopes] = useState(['read:profile', 'read:analytics']);
  const [recentlyGeneratedKey, setRecentlyGeneratedKey] = useState(null);

  // New Webhook input state
  const [newWebhookUrl, setNewWebhookUrl] = useState('');

  // Notifications State
  const [notifs, setNotifs] = useState(() => getStoredNotifications(profile?.id || 'arjun'));

  // Preferences State
  const [prefs, setPrefs] = useState(() => getStoredPreferences(profile?.id || 'arjun'));

  // Security State
  const [passwordState, setPasswordState] = useState({
    current: '',
    newPass: '',
    confirm: ''
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // UI Feedback Toast & Dirty Flag
  const [isDirty, setIsDirty] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (text, type = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  // Handle Profile Field Changes
  const handleProfileChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // Save Profile Changes
  const handleSaveProfile = () => {
    const updated = {
      ...profile,
      name: profileForm.name,
      handle: profileForm.handle,
      bio: profileForm.bio,
      email: profileForm.email,
      targetSolved: parseInt(profileForm.targetSolved, 10) || 500,
      avatar: profileForm.avatarInitials,
      avatarColor: profileForm.avatarColor,
      location: profileForm.location,
      college: profileForm.college,
      primaryLanguage: profileForm.primaryLanguage,
      targetRoles: profileForm.targetRoles
    };

    if (onUpdateProfile) {
      onUpdateProfile(updated);
    }
    setIsDirty(false);
    showToast('Profile and ambitions saved successfully!');
  };

  // Handle Platform Handle input change
  const handlePlatformHandleChange = (platId, handle) => {
    setConnections((prev) => {
      const next = {
        ...prev,
        [platId]: {
          ...(prev[platId] || { connected: false, data: null }),
          handle: handle
        }
      };
      saveStoredConnections(profile?.id || 'arjun', next);
      return next;
    });
  };

  // Test and Fetch live data for a single platform
  const handleFetchPlatform = async (platform) => {
    const currentConn = connections[platform.id] || {};
    const handleToTest = currentConn.handle || platform.defaultHandle;

    if (!handleToTest || !handleToTest.trim()) {
      showToast(`Please enter a valid ${platform.name} handle first.`, 'error');
      return;
    }

    setFetchingPlatformId(platform.id);

    try {
      const result = await testAndFetchPlatform(platform.id, handleToTest);

      const nextConn = {
        ...connections,
        [platform.id]: {
          connected: true,
          handle: handleToTest.trim(),
          status: 'synced',
          lastSynced: new Date().toISOString(),
          source: result.source,
          data: result.data
        }
      };

      setConnections(nextConn);
      saveStoredConnections(profile?.id || 'arjun', nextConn);

      // Recalculate unified stats across all platforms
      const updatedProfile = recalculateProfileFromConnections(profile, nextConn);
      if (onUpdateProfile) {
        onUpdateProfile(updatedProfile);
      }

      showToast(`Successfully synced live stats from ${platform.name}!`);
    } catch (err) {
      showToast(`Failed to sync from ${platform.name}: ${err.message}`, 'error');
    } finally {
      setFetchingPlatformId(null);
    }
  };

  // Disconnect a platform
  const handleDisconnectPlatform = (platformId) => {
    const nextConn = {
      ...connections,
      [platformId]: {
        connected: false,
        handle: '',
        status: 'disconnected',
        lastSynced: null,
        data: null
      }
    };
    setConnections(nextConn);
    saveStoredConnections(profile?.id || 'arjun', nextConn);

    const updatedProfile = recalculateProfileFromConnections(profile, nextConn);
    if (onUpdateProfile) {
      onUpdateProfile(updatedProfile);
    }
    showToast(`Disconnected platform account.`);
  };

  // Sync All Platforms Sequence
  const handleSyncAllPlatforms = async () => {
    setSyncingAll(true);
    setSyncStatusMsg('Contacting competitive programming APIs...');

    const connectedPlatforms = CODING_PLATFORMS.filter(
      (p) => connections[p.id]?.connected && connections[p.id]?.handle
    );

    if (connectedPlatforms.length === 0) {
      showToast('No platforms are connected yet. Add handles below to connect!', 'warning');
      setSyncingAll(false);
      return;
    }

    let updatedConn = { ...connections };

    for (let i = 0; i < connectedPlatforms.length; i++) {
      const p = connectedPlatforms[i];
      setSyncStatusMsg(`Syncing ${p.name} (${i + 1}/${connectedPlatforms.length})...`);
      try {
        const res = await testAndFetchPlatform(p.id, updatedConn[p.id].handle);
        updatedConn[p.id] = {
          ...updatedConn[p.id],
          status: 'synced',
          lastSynced: new Date().toISOString(),
          source: res.source,
          data: res.data
        };
      } catch (e) {
        console.warn(`Sync failed for ${p.name}`, e);
      }
    }

    setConnections(updatedConn);
    saveStoredConnections(profile?.id || 'arjun', updatedConn);

    const updatedProfile = recalculateProfileFromConnections(profile, updatedConn);
    if (onUpdateProfile) {
      onUpdateProfile(updatedProfile);
    }

    setSyncingAll(false);
    setSyncStatusMsg('');
    showToast(`Synchronized ${connectedPlatforms.length} coding platforms!`);
  };

  // Create API Key
  const handleCreateApiKey = () => {
    if (!newKeyName.trim()) {
      showToast('Please enter a name for the API key.', 'error');
      return;
    }

    const created = generateNewApiKey(newKeyName.trim(), newKeyScopes);
    const nextKeys = [created, ...apiKeys];
    setApiKeys(nextKeys);
    saveStoredApiKeys(profile?.id || 'arjun', nextKeys);
    setRecentlyGeneratedKey(created);
    setShowNewKeyModal(false);
    setNewKeyName('');
    showToast('API Key generated successfully! Make sure to copy it now.');
  };

  const handleRevokeApiKey = (keyId) => {
    const nextKeys = apiKeys.filter((k) => k.id !== keyId);
    setApiKeys(nextKeys);
    saveStoredApiKeys(profile?.id || 'arjun', nextKeys);
    showToast('API Key revoked.');
  };

  // Webhooks
  const handleAddWebhook = () => {
    if (!newWebhookUrl.trim() || !newWebhookUrl.startsWith('http')) {
      showToast('Please enter a valid HTTP/HTTPS Webhook URL.', 'error');
      return;
    }
    const newWh = {
      id: 'wh_' + Date.now(),
      url: newWebhookUrl.trim(),
      events: ['streak_milestone', 'contest_rating_up'],
      secret: 'whsec_' + Math.random().toString(36).substring(2, 10),
      active: true,
      lastDelivery: 'Never tested'
    };
    const next = [...webhooks, newWh];
    setWebhooks(next);
    saveStoredWebhooks(profile?.id || 'arjun', next);
    setNewWebhookUrl('');
    showToast('Webhook endpoint registered!');
  };

  const handleDeleteWebhook = (whId) => {
    const next = webhooks.filter((w) => w.id !== whId);
    setWebhooks(next);
    saveStoredWebhooks(profile?.id || 'arjun', next);
    showToast('Webhook removed.');
  };

  const handleCopy = (text, label) => {
    navigator.clipboard?.writeText(text);
    showToast(`${label} copied to clipboard!`);
  };

  // Notification toggles
  const handleToggleNotif = (field) => {
    const next = { ...notifs, [field]: !notifs[field] };
    setNotifs(next);
    saveStoredNotifications(profile?.id || 'arjun', next);
    showToast('Notification preference updated.');
  };

  // Preference changes
  const handlePreferenceChange = (field, value) => {
    const next = { ...prefs, [field]: value };
    setPrefs(next);
    saveStoredPreferences(profile?.id || 'arjun', next);
    showToast('Preference updated.');
  };

  // Export Data
  const handleExportData = () => {
    const fullData = {
      exportedAt: new Date().toISOString(),
      profile: profile,
      connections: connections,
      apiKeys: apiKeys.map((k) => ({ id: k.id, name: k.name, scopes: k.scopes, createdAt: k.createdAt })),
      notifications: notifs,
      preferences: prefs
    };

    const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algolens-profile-${profileForm.handle || 'user'}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Profile and synced data exported as JSON!');
  };

  const connectedCount = Object.values(connections).filter((c) => c.connected).length;

  return (
    <section className="page-section" id="p7" style={{ minHeight: 'calc(100vh - 180px)', paddingBottom: '60px' }}>
      <div className="wrap">
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div
            style={{
              position: 'fixed',
              bottom: '28px',
              right: '28px',
              zIndex: 300,
              background: toastMessage.type === 'error' ? 'var(--danger)' : '#0F172A',
              color: '#FFFFFF',
              padding: '12px 20px',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.88rem',
              fontWeight: 600,
              animation: 'fadeInUp 0.2s ease-out'
            }}
          >
            {toastMessage.type === 'error' ? (
              <AlertCircle size={18} color="#FECDD3" />
            ) : (
              <CheckCircle2 size={18} color="#34D399" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        )}

        {/* Page Top Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '28px'
          }}
        >
          <div>
            <div className="idx">07 — SYSTEM &amp; INTEGRATIONS</div>
            <h1 className="editorial-h1" style={{ marginTop: '8px', fontSize: '2.4rem' }}>
              Account Settings &amp; <span style={{ color: 'var(--primary)' }}>Platforms</span>
            </h1>
            <p className="editorial-lede" style={{ marginTop: '8px', maxWidth: '68ch' }}>
              Connect your coding website handles, fetch real-time ratings, configure developer API tokens, and calibrate your FAANG interview ambitions.
            </p>
          </div>

          {/* Quick Stats Pill Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              background: 'var(--panel)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--line)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981' }} />
              <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink)' }}>
                {connectedCount} Platforms Linked
              </span>
            </div>
            <span style={{ color: 'var(--line-strong)' }}>|</span>
            <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-dim)' }}>
              Goal: <b style={{ color: 'var(--primary)' }}>{profile?.overallSolved || 324}</b> / {profileForm.targetSolved} Solved
            </div>
          </div>
        </div>

        {/* Unsaved Changes Banner */}
        {isDirty && (
          <div
            style={{
              background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
              border: '1px solid #C7D2FE',
              borderRadius: 'var(--radius-md)',
              padding: '12px 20px',
              marginBottom: '24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={18} color="var(--primary)" />
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--ink)' }}>
                You have unsaved changes in your profile.
              </span>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  setProfileForm({
                    name: profile?.name || '',
                    handle: profile?.handle || '',
                    email: profile?.email || '',
                    bio: profile?.bio || '',
                    location: profile?.location || '',
                    college: profile?.college || '',
                    targetSolved: profile?.targetSolved || 500,
                    weeklyVelocity: profile?.weeklyGrowth || 22,
                    primaryLanguage: profile?.primaryLanguage || 'C++20',
                    avatarInitials: profile?.avatar || 'AK',
                    avatarColor: profile?.avatarColor || '#4F46E5',
                    targetRoles: profile?.targetRoles || ['faang', 'fintech']
                  });
                  setIsDirty(false);
                }}
                className="editorial-button secondary"
                style={{ padding: '6px 14px', fontSize: '0.78rem' }}
              >
                Discard
              </button>
              <button
                onClick={handleSaveProfile}
                className="editorial-button"
                style={{ padding: '6px 16px', fontSize: '0.78rem' }}
              >
                <Check size={14} />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Settings Layout: Left Tabs + Right Panel */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '260px 1fr',
            gap: '28px',
            alignItems: 'start'
          }}
        >
          {/* Sub Navigation Sidebar */}
          <div
            style={{
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-xl)',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              boxShadow: '0 4px 16px -2px rgba(15, 23, 42, 0.03)',
              position: 'sticky',
              top: '80px'
            }}
          >
            {[
              { id: 'platforms', label: 'Coding Platforms', icon: Link2, badge: `${connectedCount} active` },
              { id: 'profile', label: 'Profile & Ambitions', icon: User },
              { id: 'api', label: 'API & Developer Keys', icon: Key, badge: `${apiKeys.length}` },
              { id: 'notifications', label: 'Alarms & Reminders', icon: Bell },
              { id: 'preferences', label: 'Preferences & UI', icon: Sliders },
              { id: 'security', label: 'Security & Sessions', icon: Shield },
              { id: 'data', label: 'Data & Danger Zone', icon: Trash2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: 'none',
                    background: isActive ? 'var(--primary-light)' : 'transparent',
                    color: isActive ? 'var(--primary)' : 'var(--ink-dim)',
                    cursor: 'pointer',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.86rem',
                    textAlign: 'left',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Icon size={17} color={isActive ? 'var(--primary)' : 'var(--ink-faint)'} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && (
                    <span
                      className="mono"
                      style={{
                        fontSize: '0.66rem',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-full)',
                        background: isActive ? 'var(--primary)' : 'var(--paper-2)',
                        color: isActive ? '#fff' : 'var(--ink-faint)',
                        fontWeight: 600
                      }}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Content Stage */}
          <div
            style={{
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-xl)',
              padding: '32px',
              boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.04)'
            }}
          >
            {/* ════════════════════════════════════════════════════════════════
                TAB 1: CODING PLATFORMS & LIVE SYNC (THE PRIMARY USER ASK)
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'platforms' && (
              <div>
                {/* Header Strip with Sync All Button */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    borderBottom: '1px solid var(--line)',
                    paddingBottom: '20px',
                    marginBottom: '26px',
                    flexWrap: 'wrap',
                    gap: '16px'
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                      Connected Coding Platforms &amp; API Sync
                    </h2>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                      Enter your public handles on LeetCode, Codeforces, CodeChef, and GitHub. AlgoLens will fetch live contest ratings, solved counts, and submission logs.
                    </p>
                  </div>

                  <button
                    onClick={handleSyncAllPlatforms}
                    disabled={syncingAll}
                    className="editorial-button"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      opacity: syncingAll ? 0.7 : 1
                    }}
                  >
                    <RefreshCw size={15} className={syncingAll ? 'spin-anim' : ''} />
                    <span>{syncingAll ? 'Syncing...' : 'Sync All Platforms'}</span>
                  </button>
                </div>

                {syncStatusMsg && (
                  <div
                    style={{
                      background: 'var(--paper-2)',
                      border: '1px solid var(--line)',
                      padding: '10px 16px',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '20px',
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      color: 'var(--primary)',
                      fontWeight: 600
                    }}
                  >
                    <RefreshCw size={14} className="spin-anim" />
                    <span>{syncStatusMsg}</span>
                  </div>
                )}

                {/* Platform Cards List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {CODING_PLATFORMS.map((platform) => {
                    const conn = connections[platform.id] || {
                      connected: false,
                      handle: '',
                      status: 'disconnected'
                    };
                    const isFetching = fetchingPlatformId === platform.id;
                    const isConnected = conn.connected;

                    return (
                      <div
                        key={platform.id}
                        style={{
                          border: isConnected ? '1px solid var(--line-strong)' : '1px solid var(--line)',
                          borderRadius: 'var(--radius-lg)',
                          padding: '20px 22px',
                          background: isConnected ? 'var(--panel)' : 'var(--paper)',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            flexWrap: 'wrap',
                            gap: '14px'
                          }}
                        >
                          {/* Platform Brand & Info */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                            <div
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '12px',
                                background: platform.badgeColor,
                                border: `1px solid ${platform.iconColor}22`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '1rem',
                                color: platform.accentColor,
                                flexShrink: 0
                              }}
                            >
                              {platform.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)' }}>
                                  {platform.name}
                                </span>
                                {isConnected ? (
                                  <span
                                    className="mono"
                                    style={{
                                      fontSize: '0.68rem',
                                      padding: '2px 8px',
                                      borderRadius: 'var(--radius-full)',
                                      background: '#ECFDF5',
                                      color: '#059669',
                                      fontWeight: 700,
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px'
                                    }}
                                  >
                                    <Check size={11} /> Linked &amp; Synced
                                  </span>
                                ) : (
                                  <span
                                    className="mono"
                                    style={{
                                      fontSize: '0.68rem',
                                      padding: '2px 8px',
                                      borderRadius: 'var(--radius-full)',
                                      background: 'var(--paper-3)',
                                      color: 'var(--ink-faint)',
                                      fontWeight: 600
                                    }}
                                  >
                                    Not Connected
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                                {platform.tagline}
                              </div>
                            </div>
                          </div>

                          {/* Quick external link */}
                          <a
                            href={platform.websiteUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              fontSize: '0.75rem',
                              color: 'var(--ink-faint)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              textDecoration: 'none'
                            }}
                          >
                            <span>Official site</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>

                        {/* Connection Inputs & Actions Row */}
                        <div
                          style={{
                            marginTop: '16px',
                            paddingTop: '16px',
                            borderTop: '1px solid var(--line)',
                            display: 'grid',
                            gridTemplateColumns: '1fr auto',
                            gap: '12px',
                            alignItems: 'center'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <div style={{ position: 'relative', flex: '1', minWidth: '220px' }}>
                              <span
                                className="mono"
                                style={{
                                  position: 'absolute',
                                  left: '12px',
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                  color: 'var(--ink-faint)',
                                  fontSize: '0.8rem'
                                }}
                              >
                                @
                              </span>
                              <input
                                type="text"
                                placeholder={`Enter ${platform.name} username / handle`}
                                value={conn.handle || ''}
                                onChange={(e) => handlePlatformHandleChange(platform.id, e.target.value)}
                                style={{
                                  width: '100%',
                                  padding: '9px 12px 9px 30px',
                                  borderRadius: 'var(--radius-sm)',
                                  border: '1px solid var(--line-strong)',
                                  background: 'var(--panel)',
                                  color: 'var(--ink)',
                                  fontSize: '0.86rem',
                                  fontFamily: 'var(--font-mono)'
                                }}
                              />
                            </div>

                            <button
                              onClick={() => handleFetchPlatform(platform)}
                              disabled={isFetching}
                              className="editorial-button"
                              style={{
                                padding: '9px 16px',
                                fontSize: '0.8rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                              }}
                            >
                              <RefreshCw size={13} className={isFetching ? 'spin-anim' : ''} />
                              <span>{isFetching ? 'Fetching Live Data...' : isConnected ? 'Re-Sync Live Data' : 'Connect & Fetch'}</span>
                            </button>

                            {isConnected && (
                              <button
                                onClick={() => handleDisconnectPlatform(platform.id)}
                                className="editorial-button secondary"
                                style={{
                                  padding: '9px 14px',
                                  fontSize: '0.8rem',
                                  color: 'var(--danger)'
                                }}
                              >
                                Unlink
                              </button>
                            )}
                          </div>

                          {/* Last synced timestamp */}
                          {conn.lastSynced && (
                            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-faint)', textAlign: 'right' }}>
                              Last synced: {new Date(conn.lastSynced).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}
                        </div>

                        {/* Live Extracted Metrics Strip when connected */}
                        {isConnected && conn.data && (
                          <div
                            style={{
                              marginTop: '14px',
                              background: 'var(--paper-2)',
                              padding: '12px 16px',
                              borderRadius: 'var(--radius-md)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '12px'
                            }}
                          >
                            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                              {conn.data.rating !== undefined && (
                                <div>
                                  <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
                                    Rating
                                  </span>
                                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)' }}>
                                    {conn.data.rating} {conn.data.rankTier ? `(${conn.data.rankTier})` : ''}
                                  </div>
                                </div>
                              )}

                              {conn.data.solved !== undefined && (
                                <div>
                                  <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
                                    Solved
                                  </span>
                                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)' }}>
                                    {conn.data.solved} problems
                                  </div>
                                </div>
                              )}

                              {conn.data.solvedCount !== undefined && (
                                <div>
                                  <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
                                    Problems Solved
                                  </span>
                                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)' }}>
                                    {conn.data.solvedCount}
                                  </div>
                                </div>
                              )}

                              {conn.data.publicRepos !== undefined && (
                                <div>
                                  <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
                                    Public Repos
                                  </span>
                                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)' }}>
                                    {conn.data.publicRepos} ({conn.data.followers} followers)
                                  </div>
                                </div>
                              )}

                              {conn.data.stars !== undefined && (
                                <div>
                                  <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
                                    Tier
                                  </span>
                                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--gold-dark)' }}>
                                    {conn.data.stars}
                                  </div>
                                </div>
                              )}

                              {conn.data.score !== undefined && (
                                <div>
                                  <span className="mono" style={{ fontSize: '0.66rem', color: 'var(--ink-faint)', textTransform: 'uppercase' }}>
                                    Practice Score
                                  </span>
                                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--teal)' }}>
                                    {conn.data.score} pts
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* View Raw JSON Payload Button */}
                            <button
                              onClick={() => setActivePayloadModal({ platform: platform.name, data: conn.data, source: conn.source })}
                              style={{
                                background: 'transparent',
                                border: '1px solid var(--line-strong)',
                                borderRadius: 'var(--radius-sm)',
                                padding: '4px 10px',
                                fontSize: '0.72rem',
                                color: 'var(--ink-dim)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                              }}
                            >
                              <Code2 size={13} />
                              <span>Inspect Payload</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════════
                TAB 2: PROFILE & AMBITIONS
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'profile' && (
              <div>
                <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '18px', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                    Profile Identity &amp; Ambitions
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                    Configure how you appear on leaderboards and set your competitive programming target quotas.
                  </p>
                </div>

                {/* Avatar & Display Name Row */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px',
                    marginBottom: '28px',
                    padding: '20px',
                    background: 'var(--paper-2)',
                    borderRadius: 'var(--radius-lg)'
                  }}
                >
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '18px',
                      background: profileForm.avatarColor,
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.6rem',
                      fontWeight: 800,
                      boxShadow: '0 6px 18px rgba(79, 70, 229, 0.3)'
                    }}
                  >
                    {profileForm.avatarInitials}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--ink)' }}>
                        {profileForm.name}
                      </span>
                      <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>
                        @{profileForm.handle}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                      {profileForm.college} · {profileForm.location}
                    </div>

                    {/* Color badge picker for avatar */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px', alignItems: 'center' }}>
                      <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--ink-faint)' }}>Avatar Theme:</span>
                      {['#4F46E5', '#0D9488', '#D97706', '#E11D48', '#0284C7', '#7C3AED'].map((color) => (
                        <button
                          key={color}
                          onClick={() => handleProfileChange('avatarColor', color)}
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: color,
                            border: profileForm.avatarColor === color ? '2px solid #000' : 'none',
                            cursor: 'pointer',
                            outline: 'none'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Form Fields Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      Full Display Name
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => handleProfileChange('name', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      AlgoLens Handle
                    </label>
                    <input
                      type="text"
                      value={profileForm.handle}
                      onChange={(e) => handleProfileChange('handle', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem',
                        fontFamily: 'var(--font-mono)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => handleProfileChange('email', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      College / University
                    </label>
                    <input
                      type="text"
                      value={profileForm.college}
                      onChange={(e) => handleProfileChange('college', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      Location &amp; Country
                    </label>
                    <input
                      type="text"
                      value={profileForm.location}
                      onChange={(e) => handleProfileChange('location', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      Primary Programming Language
                    </label>
                    <select
                      value={profileForm.primaryLanguage}
                      onChange={(e) => handleProfileChange('primaryLanguage', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    >
                      <option value="C++20">C++20 (Competitive Default)</option>
                      <option value="Java 21">Java 21</option>
                      <option value="Python 3.12">Python 3.12</option>
                      <option value="Rust 2024">Rust</option>
                      <option value="Go 1.22">Go</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                    Headline / Bio
                  </label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => handleProfileChange('bio', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--line-strong)',
                      background: 'var(--panel)',
                      color: 'var(--ink)',
                      fontSize: '0.88rem',
                      lineHeight: 1.5
                    }}
                  />
                </div>

                {/* CP Goals & Target Ambitions */}
                <div
                  style={{
                    background: 'var(--paper)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px 22px',
                    marginBottom: '24px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <Target size={18} color="var(--primary)" />
                    <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--ink)' }}>
                      Target Benchmarks &amp; Velocities
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink)' }}>
                          Total Target Solved
                        </span>
                        <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--primary)' }}>
                          {profileForm.targetSolved} problems
                        </span>
                      </div>
                      <input
                        type="range"
                        min="200"
                        max="1200"
                        step="50"
                        value={profileForm.targetSolved}
                        onChange={(e) => handleProfileChange('targetSolved', e.target.value)}
                      />
                      <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-faint)', marginTop: '4px' }}>
                        Typical FAANG threshold is 450 - 600 medium/hard problems.
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink)' }}>
                          Weekly Velocity Target
                        </span>
                        <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--teal)' }}>
                          {profileForm.weeklyVelocity} problems / wk
                        </span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="40"
                        step="1"
                        value={profileForm.weeklyVelocity}
                        onChange={(e) => handleProfileChange('weeklyVelocity', e.target.value)}
                      />
                      <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-faint)', marginTop: '4px' }}>
                        At this pace: Target reached in ~{Math.ceil(Math.max(0, profileForm.targetSolved - (profile?.overallSolved || 324)) / profileForm.weeklyVelocity)} weeks.
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button onClick={handleSaveProfile} className="editorial-button">
                    <Check size={14} />
                    <span>Save Profile Changes</span>
                  </button>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════════
                TAB 3: API & DEVELOPER ACCESS (PERSONAL API KEYS & WEBHOOKS)
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'api' && (
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    borderBottom: '1px solid var(--line)',
                    paddingBottom: '18px',
                    marginBottom: '24px',
                    flexWrap: 'wrap',
                    gap: '14px'
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                      Personal API Tokens &amp; Webhooks
                    </h2>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                      Authenticate command line tools, VS Code extensions, or push automated submissions from Chrome.
                    </p>
                  </div>

                  <button
                    onClick={() => setShowNewKeyModal(true)}
                    className="editorial-button"
                    style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Plus size={14} />
                    <span>Generate New Key</span>
                  </button>
                </div>

                {/* Recently generated key alert */}
                {recentlyGeneratedKey && (
                  <div
                    style={{
                      background: '#ECFDF5',
                      border: '1px solid #A7F3D0',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px 20px',
                      marginBottom: '24px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: '#065F46' }}>
                        New Token Generated: {recentlyGeneratedKey.name}
                      </span>
                      <button
                        onClick={() => setRecentlyGeneratedKey(null)}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                      >
                        <X size={16} color="#065F46" />
                      </button>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: '#047857', marginTop: '4px' }}>
                      Copy this key now. For your security, it will not be displayed again.
                    </p>
                    <div
                      style={{
                        marginTop: '10px',
                        background: '#FFFFFF',
                        border: '1px solid #D1FAE5',
                        borderRadius: 'var(--radius-sm)',
                        padding: '8px 12px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <code className="mono" style={{ fontSize: '0.82rem', color: '#065F46', wordBreak: 'break-all' }}>
                        {recentlyGeneratedKey.key}
                      </code>
                      <button
                        onClick={() => handleCopy(recentlyGeneratedKey.key, 'Token')}
                        style={{
                          background: '#047857',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '4px',
                          padding: '4px 10px',
                          fontSize: '0.74rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          marginLeft: '12px',
                          flexShrink: 0
                        }}
                      >
                        <Copy size={12} />
                        <span>Copy</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Active Keys List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '32px' }}>
                  {apiKeys.map((k) => (
                    <div
                      key={k.id}
                      style={{
                        border: '1px solid var(--line)',
                        borderRadius: 'var(--radius-md)',
                        padding: '16px 20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--ink)' }}>
                            {k.name}
                          </span>
                          <span
                            className="mono"
                            style={{
                              fontSize: '0.66rem',
                              padding: '2px 8px',
                              borderRadius: 'var(--radius-full)',
                              background: '#F0FDF4',
                              color: '#15803D',
                              fontWeight: 700
                            }}
                          >
                            Active
                          </span>
                        </div>
                        <div
                          className="mono"
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--ink-faint)',
                            marginTop: '4px',
                            display: 'flex',
                            gap: '12px',
                            alignItems: 'center'
                          }}
                        >
                          <span>{k.maskedKey}</span>
                          <span>·</span>
                          <span>Last used: {k.lastUsed}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                          {k.scopes.map((s) => (
                            <span
                              key={s}
                              className="mono"
                              style={{
                                fontSize: '0.64rem',
                                padding: '1px 6px',
                                borderRadius: '4px',
                                background: 'var(--paper-2)',
                                color: 'var(--ink-dim)',
                                border: '1px solid var(--line)'
                              }}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleCopy(k.key, 'Token')}
                          className="editorial-button secondary"
                          style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                        >
                          <Copy size={13} />
                          <span>Copy</span>
                        </button>
                        <button
                          onClick={() => handleRevokeApiKey(k.id)}
                          style={{
                            background: 'transparent',
                            border: '1px solid #FECDD3',
                            borderRadius: 'var(--radius-full)',
                            padding: '6px 12px',
                            fontSize: '0.76rem',
                            color: 'var(--danger)',
                            cursor: 'pointer',
                            fontWeight: 600
                          }}
                        >
                          Revoke
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Inbound Webhooks Section */}
                <div
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px 22px',
                    marginBottom: '32px'
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Inbound Webhook Listeners
                  </span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--ink-dim)', marginBottom: '14px' }}>
                    Configure endpoints that receive HTTP POST events when competitive coding milestones are unlocked.
                  </p>

                  <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                    <input
                      type="url"
                      placeholder="https://your-service.com/api/webhooks"
                      value={newWebhookUrl}
                      onChange={(e) => setNewWebhookUrl(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '9px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        fontSize: '0.84rem'
                      }}
                    />
                    <button onClick={handleAddWebhook} className="editorial-button" style={{ padding: '9px 16px', fontSize: '0.78rem' }}>
                      Add Webhook
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {webhooks.map((wh) => (
                      <div
                        key={wh.id}
                        style={{
                          background: 'var(--paper-2)',
                          padding: '12px 16px',
                          borderRadius: 'var(--radius-md)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <div className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink)' }}>
                            {wh.url}
                          </div>
                          <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-faint)', marginTop: '2px' }}>
                            Secret: {wh.secret} · Status: {wh.lastDelivery}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteWebhook(wh.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--danger)',
                            cursor: 'pointer',
                            fontSize: '0.76rem',
                            fontWeight: 600
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Interactive API Docs & cURL Examples */}
                <div
                  style={{
                    background: 'var(--paper)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px 22px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Terminal size={17} color="var(--primary)" />
                    <span style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--ink)' }}>
                      Quickstart: Query Your Solved Stats via cURL
                    </span>
                  </div>

                  <div
                    style={{
                      background: '#0F172A',
                      color: '#E2E8F0',
                      borderRadius: 'var(--radius-md)',
                      padding: '14px 18px',
                      position: 'relative'
                    }}
                  >
                    <pre className="mono" style={{ fontSize: '0.78rem', overflowX: 'auto', margin: 0 }}>
{`curl -X GET "https://api.algolens.dev/v1/user/stats" \\
  -H "Authorization: Bearer ${apiKeys[0]?.maskedKey || 'alg_live_your_token_here'}" \\
  -H "Content-Type: application/json"`}
                    </pre>
                    <button
                      onClick={() =>
                        handleCopy(
                          `curl -X GET "https://api.algolens.dev/v1/user/stats" -H "Authorization: Bearer ${apiKeys[0]?.key || 'alg_live_demo'}"`,
                          'cURL snippet'
                        )
                      }
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '12px',
                        background: 'rgba(255,255,255,0.15)',
                        border: 'none',
                        color: '#fff',
                        borderRadius: '4px',
                        padding: '4px 8px',
                        fontSize: '0.7rem',
                        cursor: 'pointer'
                      }}
                    >
                      Copy
                    </button>
                  </div>

                  <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-faint)', marginTop: '10px' }}>
                    Rate limit: 10,000 requests / hour per token. SDK available for Node.js and Python.
                  </div>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════════
                TAB 4: NOTIFICATIONS & ALARMS
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'notifications' && (
              <div>
                <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '18px', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                    Contest Alarms &amp; Streak Reminders
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                    Configure automatic contest alerts and daily solve consistency push reminders.
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {[
                    {
                      key: 'dailyStreakReminder',
                      title: 'Daily Streak Safeguard',
                      desc: 'Sends a reminder if you have not registered a solved problem today by 21:00.',
                      icon: Zap
                    },
                    {
                      key: 'cfContestAlert',
                      title: 'Codeforces Div. 2 / Div. 3 Alarms',
                      desc: 'Notify 60 minutes before Codeforces rated rounds begin.',
                      icon: Bell
                    },
                    {
                      key: 'lcContestAlert',
                      title: 'LeetCode Weekly & Biweekly Contests',
                      desc: 'Alert for Saturday 8:00 PM (Biweekly) and Sunday 8:00 AM (Weekly) contests.',
                      icon: Bell
                    },
                    {
                      key: 'weeklyPerformanceDigest',
                      title: 'Weekly Performance Digest',
                      desc: 'Summary of rating deltas, weak topic improvements, and FAANG readiness delta.',
                      icon: TrendingUp
                    },
                    {
                      key: 'soundEffects',
                      title: 'Platform Audio Feedback',
                      desc: 'Play sound cue upon successful synchronization and milestone unlock.',
                      icon: Radio
                    }
                  ].map((item) => {
                    const enabled = notifs[item.key];
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.key}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '16px 20px',
                          border: '1px solid var(--line)',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--panel)'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <div
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '10px',
                              background: enabled ? 'var(--primary-light)' : 'var(--paper-2)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: enabled ? 'var(--primary)' : 'var(--ink-faint)'
                            }}
                          >
                            <Icon size={18} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink)' }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                              {item.desc}
                            </div>
                          </div>
                        </div>

                        {/* Toggle switch */}
                        <div
                          onClick={() => handleToggleNotif(item.key)}
                          style={{
                            width: '46px',
                            height: '24px',
                            borderRadius: '12px',
                            background: enabled ? 'var(--primary)' : 'var(--line-strong)',
                            position: 'relative',
                            cursor: 'pointer',
                            transition: 'background 0.2s ease'
                          }}
                        >
                          <div
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              background: '#fff',
                              position: 'absolute',
                              top: '3px',
                              left: enabled ? '24px' : '3px',
                              transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                              boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════════
                TAB 5: PREFERENCES & THEME
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'preferences' && (
              <div>
                <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '18px', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                    Interface &amp; Display Preferences
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                    Personalize typography, visual themes, and default landing views.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '8px' }}>
                      Default Starting Page
                    </label>
                    <select
                      value={prefs.defaultStartPage}
                      onChange={(e) => handlePreferenceChange('defaultStartPage', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    >
                      <option value="p1">01 — Overview</option>
                      <option value="p2">02 — Current Progress</option>
                      <option value="p3">03 — Analytics Engine</option>
                      <option value="p4">04 — Goals & Readiness</option>
                      <option value="p5">05 — Live Dashboard</option>
                      <option value="p6">06 — Tech Stack</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '8px' }}>
                      Monospace Font
                    </label>
                    <select
                      value={prefs.codeFont}
                      onChange={(e) => handlePreferenceChange('codeFont', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--line-strong)',
                        background: 'var(--panel)',
                        color: 'var(--ink)',
                        fontSize: '0.88rem'
                      }}
                    >
                      <option value="JetBrains Mono">JetBrains Mono (Default)</option>
                      <option value="Fira Code">Fira Code (with ligatures)</option>
                      <option value="Source Code Pro">Source Code Pro</option>
                    </select>
                  </div>
                </div>

                {/* Leaderboard privacy */}
                <div
                  style={{
                    padding: '16px 20px',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink)' }}>
                      Public College Leaderboard Visibility
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                      Include your normalized competitive rating on the DTU internal leaderboards.
                    </div>
                  </div>
                  <div
                    onClick={() => handlePreferenceChange('publicLeaderboard', !prefs.publicLeaderboard)}
                    style={{
                      width: '46px',
                      height: '24px',
                      borderRadius: '12px',
                      background: prefs.publicLeaderboard ? 'var(--primary)' : 'var(--line-strong)',
                      position: 'relative',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease'
                    }}
                  >
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: '#fff',
                        position: 'absolute',
                        top: '3px',
                        left: prefs.publicLeaderboard ? '24px' : '3px',
                        transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════════
                TAB 6: SECURITY & SESSIONS
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'security' && (
              <div>
                <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '18px', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                    Security, Authentication &amp; Sessions
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                    Manage passwords, two-factor authentication, and active logged-in devices.
                  </p>
                </div>

                {/* 2FA Status */}
                <div
                  style={{
                    padding: '16px 20px',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '24px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink)' }}>
                      Two-Factor Authentication (2FA)
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                      Require an authenticator TOTP token when logging in from new devices.
                    </div>
                  </div>
                  <div
                    onClick={() => {
                      setTwoFactorEnabled(!twoFactorEnabled);
                      showToast(twoFactorEnabled ? '2FA disabled.' : '2FA enabled successfully!');
                    }}
                    style={{
                      width: '46px',
                      height: '24px',
                      borderRadius: '12px',
                      background: twoFactorEnabled ? 'var(--primary)' : 'var(--line-strong)',
                      position: 'relative',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease'
                    }}
                  >
                    <div
                      style={{
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        background: '#fff',
                        position: 'absolute',
                        top: '3px',
                        left: twoFactorEnabled ? '24px' : '3px',
                        transition: 'left 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    />
                  </div>
                </div>

                {/* Change Password Form */}
                <div
                  style={{
                    background: 'var(--paper)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '20px 22px',
                    marginBottom: '28px'
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--ink)', display: 'block', marginBottom: '14px' }}>
                    Update Password
                  </span>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-dim)', marginBottom: '4px' }}>
                        Current Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwordState.current}
                        onChange={(e) => setPasswordState({ ...passwordState, current: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--line-strong)',
                          background: 'var(--panel)',
                          fontSize: '0.85rem'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-dim)', marginBottom: '4px' }}>
                        New Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwordState.newPass}
                        onChange={(e) => setPasswordState({ ...passwordState, newPass: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--line-strong)',
                          background: 'var(--panel)',
                          fontSize: '0.85rem'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-dim)', marginBottom: '4px' }}>
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwordState.confirm}
                        onChange={(e) => setPasswordState({ ...passwordState, confirm: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--line-strong)',
                          background: 'var(--panel)',
                          fontSize: '0.85rem'
                        }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!passwordState.current || !passwordState.newPass) {
                        showToast('Please fill out all password fields.', 'error');
                        return;
                      }
                      if (passwordState.newPass !== passwordState.confirm) {
                        showToast('New passwords do not match.', 'error');
                        return;
                      }
                      setPasswordState({ current: '', newPass: '', confirm: '' });
                      showToast('Password updated securely!');
                    }}
                    className="editorial-button"
                    style={{ padding: '8px 16px', fontSize: '0.78rem' }}
                  >
                    Update Password
                  </button>
                </div>

                {/* Active Sessions */}
                <div>
                  <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--ink)', display: 'block', marginBottom: '12px' }}>
                    Active Logged-In Sessions
                  </span>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {[
                      {
                        device: 'Windows 11 · Chrome 134',
                        location: 'New Delhi, India (Current Device)',
                        ip: '103.212.144.12',
                        current: true
                      },
                      {
                        device: 'macOS Sequoia · Safari 18',
                        location: 'Bangalore, India',
                        ip: '49.207.218.90',
                        current: false
                      }
                    ].map((sess, idx) => (
                      <div
                        key={idx}
                        style={{
                          border: '1px solid var(--line)',
                          borderRadius: 'var(--radius-md)',
                          padding: '12px 18px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <Laptop size={18} color="var(--ink-dim)" />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--ink)' }}>
                              {sess.device} {sess.current && <span style={{ color: '#10B981', fontSize: '0.72rem' }}>● Current</span>}
                            </div>
                            <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-faint)' }}>
                              {sess.location} · {sess.ip}
                            </div>
                          </div>
                        </div>

                        {!sess.current && (
                          <button
                            onClick={() => showToast('Session revoked.')}
                            style={{
                              background: 'transparent',
                              border: '1px solid var(--line)',
                              borderRadius: 'var(--radius-sm)',
                              padding: '4px 10px',
                              fontSize: '0.74rem',
                              color: 'var(--danger)',
                              cursor: 'pointer'
                            }}
                          >
                            Terminate
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ════════════════════════════════════════════════════════════════
                TAB 7: DATA & DANGER ZONE
            ════════════════════════════════════════════════════════════════ */}
            {activeTab === 'data' && (
              <div>
                <div style={{ borderBottom: '1px solid var(--line)', paddingBottom: '18px', marginBottom: '24px' }}>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)' }}>
                    Data Portability &amp; Account Controls
                  </h2>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-dim)', marginTop: '4px' }}>
                    Export your full profile and problem solution history or reset cached sync logs.
                  </p>
                </div>

                {/* Export Data */}
                <div
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-md)',
                    padding: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '28px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem', color: 'var(--ink)' }}>
                      Export Complete CP Archive (JSON)
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                      Includes connected accounts, solved problem quotas, rating snapshots, and API keys.
                    </div>
                  </div>
                  <button onClick={handleExportData} className="editorial-button secondary">
                    <Download size={14} />
                    <span>Download JSON</span>
                  </button>
                </div>

                {/* Danger Zone */}
                <div
                  style={{
                    border: '1px solid #FECDD3',
                    background: '#FFF1F2',
                    borderRadius: 'var(--radius-lg)',
                    padding: '22px'
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--danger)', display: 'block', marginBottom: '8px' }}>
                    Danger Zone
                  </span>
                  <p style={{ fontSize: '0.8rem', color: '#9F1239', marginBottom: '16px' }}>
                    Actions here are irreversible. Please proceed with caution.
                  </p>

                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => {
                        localStorage.clear();
                        showToast('All local cache cleared! Refreshing...');
                        setTimeout(() => window.location.reload(), 800);
                      }}
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #FDA4AF',
                        color: 'var(--danger)',
                        borderRadius: 'var(--radius-md)',
                        padding: '8px 16px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Clear Synced Platform Caches
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════
            RAW PAYLOAD MODAL
        ════════════════════════════════════════════════════════════════ */}
        {activePayloadModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 400,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
          >
            <div
              style={{
                background: '#0F172A',
                color: '#E2E8F0',
                borderRadius: 'var(--radius-lg)',
                padding: '24px',
                maxWidth: '620px',
                width: '100%',
                maxHeight: '85vh',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#fff' }}>
                    {activePayloadModal.platform} Raw API Payload
                  </span>
                  <div className="mono" style={{ fontSize: '0.72rem', color: '#94A3B8', marginTop: '2px' }}>
                    Source: {activePayloadModal.source}
                  </div>
                </div>
                <button
                  onClick={() => setActivePayloadModal(null)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#fff' }}
                >
                  <X size={20} />
                </button>
              </div>

              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  background: '#1E293B',
                  borderRadius: 'var(--radius-sm)',
                  padding: '16px'
                }}
              >
                <pre className="mono" style={{ fontSize: '0.78rem', margin: 0, color: '#38BDF8' }}>
                  {JSON.stringify(activePayloadModal.data, null, 2)}
                </pre>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  onClick={() => handleCopy(JSON.stringify(activePayloadModal.data, null, 2), 'Raw payload')}
                  style={{
                    background: 'var(--primary)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px 16px',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Copy size={13} />
                  <span>Copy JSON</span>
                </button>
                <button
                  onClick={() => setActivePayloadModal(null)}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    padding: '8px 16px',
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════
            NEW API KEY MODAL
        ════════════════════════════════════════════════════════════════ */}
        {showNewKeyModal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 400,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
          >
            <div
              style={{
                background: 'var(--panel)',
                borderRadius: 'var(--radius-lg)',
                padding: '28px',
                maxWidth: '500px',
                width: '100%',
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--ink)' }}>
                  Create AlgoLens API Key
                </span>
                <button
                  onClick={() => setShowNewKeyModal(false)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                >
                  <X size={20} color="var(--ink-dim)" />
                </button>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                  Key Name / Purpose
                </label>
                <input
                  type="text"
                  placeholder="e.g. VS Code Extension, Automated Bot"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--line-strong)',
                    fontSize: '0.88rem'
                  }}
                />
              </div>

              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '8px' }}>
                  Scopes &amp; Permissions
                </label>
                {['read:profile', 'read:analytics', 'sync:triggers', 'write:submissions'].map((scope) => {
                  const checked = newKeyScopes.includes(scope);
                  return (
                    <label
                      key={scope}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '6px 0',
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                        color: 'var(--ink)'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (checked) {
                            setNewKeyScopes(newKeyScopes.filter((s) => s !== scope));
                          } else {
                            setNewKeyScopes([...newKeyScopes, scope]);
                          }
                        }}
                      />
                      <span className="mono" style={{ fontSize: '0.8rem' }}>{scope}</span>
                    </label>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button onClick={() => setShowNewKeyModal(false)} className="editorial-button secondary">
                  Cancel
                </button>
                <button onClick={handleCreateApiKey} className="editorial-button">
                  Generate Key
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 0.8s linear infinite;
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
