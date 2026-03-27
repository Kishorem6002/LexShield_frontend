import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiShieldCheck, HiUsers, HiFlag, HiClipboardList,
  HiRefresh, HiLogout, HiChartBar,
} from 'react-icons/hi';
import { adminApi } from '../../api/adminApi';
import useAuthStore from '../../store/authStore';
import './AdminDashboard.css';

const fmt = (dt) => dt ? new Date(dt).toLocaleString() : '—';

// ── Status badge ─────────────────────────────────────────────────────────────
function SBadge({ status }) {
  const map = {
    APPROVED: 'adm-badge-approved', FLAGGED:  'adm-badge-flagged',
    BLOCKED:  'adm-badge-blocked',  PENDING:  'adm-badge-pending',
    REVIEWED: 'adm-badge-reviewed', RESOLVED: 'adm-badge-resolved',
    DISMISSED:'adm-badge-dismissed',
  };
  return <span className={`adm-badge ${map[status] || 'adm-badge-user'}`}>{status}</span>;
}

// ── Metric card ───────────────────────────────────────────────────────────────
function MCard({ label, value, variant = '' }) {
  return (
    <div className="admin-metric-card">
      <div className="admin-metric-label">{label}</div>
      <div className={`admin-metric-value ${variant}`}>{value ?? 0}</div>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
function Spin() {
  return (
    <svg className="animate-spin" style={{ width: 18, height: 18, color: '#7353F6' }} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
    </svg>
  );
}

// ── TAB: Overview ─────────────────────────────────────────────────────────────
function OverviewTab({ metrics }) {
  if (!metrics) return null;
  const {
    overview_metrics: om,
    moderation_status_distribution: msd,
    sensitive_content_analysis: sca,
    recent_uploads,
    reports_analytics: ra,
    high_risk_users,
  } = metrics;

  const hasActivity = om.total_uploads > 0 || om.total_users > 0;

  return (
    <div>
      {/* Metrics */}
      <div className="admin-metrics-grid">
        <MCard label="Total Users"     value={om.total_users} />
        <MCard label="Total Uploads"   value={om.total_uploads} variant="dark" />
        <MCard label="Approved"        value={om.approved_uploads} />
        <MCard label="Flagged"         value={om.flagged_uploads}  variant="warn" />
        <MCard label="Blocked"         value={om.blocked_uploads}  variant="danger" />
        <MCard label="Pending Reviews" value={om.pending_reviews}  variant="info" />
        <MCard label="Total Reports"   value={om.total_reports}    variant="dark" />
      </div>

      {!hasActivity && (
        <div className="admin-card admin-empty">
          No user activity yet. Data will appear here once users register and post content.
        </div>
      )}

      {hasActivity && (
        <>
          <div className="admin-section-grid">
            {/* Status distribution */}
            <div className="admin-card">
              <div className="admin-card-title">Moderation Status Distribution</div>
              {Object.entries(msd || {}).every(([, v]) => v === 0)
                ? <div className="admin-empty">No moderation activity yet.</div>
                : Object.entries(msd || {}).map(([s, c]) => (
                  <div className="admin-list-item" key={s}>
                    <span style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{s.replace('_', ' ')}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <SBadge status={s} />
                      <span style={{ fontWeight: 700, color: '#2C2C2C', minWidth: 24, textAlign: 'right' }}>{c}</span>
                    </div>
                  </div>
                ))
              }
            </div>

            {/* Sensitive content */}
            <div className="admin-card">
              <div className="admin-card-title">Sensitive Content Analysis</div>
              {Object.values(sca || {}).every(v => v === 0)
                ? <div className="admin-empty">No violations detected yet.</div>
                : Object.entries(sca || {}).map(([cat, count]) => (
                  <div className="admin-list-item" key={cat}>
                    <span style={{ fontSize: '0.85rem' }}>{cat}</span>
                    <span className={`adm-badge ${count > 0 ? 'adm-badge-blocked' : 'adm-badge-user'}`}>
                      {count} {count === 1 ? 'incident' : 'incidents'}
                    </span>
                  </div>
                ))
              }
            </div>

            {/* Reports analytics */}
            <div className="admin-card">
              <div className="admin-card-title">Reports Analytics</div>
              {ra?.total_reports === 0
                ? <div className="admin-empty">No reports filed yet.</div>
                : (
                  <>
                    <div className="admin-list-item">
                      <span style={{ fontSize: '0.85rem' }}>Total Reports</span>
                      <span className="adm-badge adm-badge-pending">{ra.total_reports}</span>
                    </div>
                    {ra.by_type?.length > 0 && (
                      <>
                        <p style={{ color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0.75rem 0 0.25rem', fontWeight: 600 }}>By Type</p>
                        {ra.by_type.map(r => (
                          <div className="admin-list-item" key={r.content_type}>
                            <span style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{r.content_type}</span>
                            <span className="adm-badge adm-badge-user">{r.count}</span>
                          </div>
                        ))}
                      </>
                    )}
                    {ra.by_status?.length > 0 && (
                      <>
                        <p style={{ color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', margin: '0.75rem 0 0.25rem', fontWeight: 600 }}>By Status</p>
                        {ra.by_status.map(r => (
                          <div className="admin-list-item" key={r.status}>
                            <span style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}>{r.status}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <SBadge status={r.status} />
                              <span style={{ fontWeight: 700, color: '#2C2C2C' }}>{r.count}</span>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </>
                )
              }
            </div>
          </div>

          {/* High-risk users */}
          <div className="admin-card">
            <div className="admin-card-title">High-Risk Users</div>
            {high_risk_users?.length === 0
              ? <div className="admin-empty">No high-risk users detected. All users are in good standing.</div>
              : (
                <div className="admin-table-wrap">
                  <table className="admin-tbl">
                    <thead>
                      <tr>
                        <th>Username</th><th>Uploads</th><th>Flagged</th>
                        <th>Blocked</th><th>Reports</th><th>Risk Score</th><th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {high_risk_users.map(u => {
                        const cls = u.risk_score > 20 ? 'risk-high' : u.risk_score > 10 ? 'risk-medium' : 'risk-low';
                        return (
                          <tr key={u.username}>
                            <td style={{ color: '#7353F6', fontWeight: 600 }}>@{u.username}</td>
                            <td>{u.total_uploads}</td>
                            <td style={{ color: '#d97706', fontWeight: 600 }}>{u.flagged_count}</td>
                            <td style={{ color: '#ef4444', fontWeight: 600 }}>{u.blocked_count}</td>
                            <td>{u.reports_received}</td>
                            <td className={cls}>{u.risk_score}</td>
                            <td><span className={`adm-badge ${u.is_active ? 'adm-badge-active' : 'adm-badge-suspended'}`}>{u.is_active ? 'Active' : 'Suspended'}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )
            }
          </div>

          {/* Recent uploads */}
          <div className="admin-card">
            <div className="admin-card-title">Recent Upload Monitoring</div>
            {recent_uploads?.length === 0
              ? <div className="admin-empty">No uploads yet. Data appears here as users post content.</div>
              : (
                <div className="admin-table-wrap">
                  <table className="admin-tbl">
                    <thead>
                      <tr>
                        <th>User</th><th>Type</th><th>Modality</th><th>Status</th>
                        <th>Confidence</th><th>Reason</th><th>Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recent_uploads.map(u => (
                        <tr key={u.id}>
                          <td style={{ color: '#7353F6', fontWeight: 600 }}>@{u.username}</td>
                          <td style={{ textTransform: 'capitalize' }}>{u.content_type || '—'}</td>
                          <td style={{ textTransform: 'capitalize' }}>{u.modality}</td>
                          <td><SBadge status={u.status} /></td>
                          <td>{u.confidence_score?.toFixed(1)}%</td>
                          <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#6b7280' }}>{u.detected_labels || '—'}</td>
                          <td style={{ color: '#9ca3af', whiteSpace: 'nowrap' }}>{fmt(u.timestamp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            }
          </div>
        </>
      )}
    </div>
  );
}

// ── TAB: Users ────────────────────────────────────────────────────────────────
function UsersTab() {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [role,     setRole]     = useState('');
  const [updating, setUpdating] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ search, role });
      setUsers(res.data.results || []);
    } catch (_) {}
    setLoading(false);
  }, [search, role]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (id, field, val) => {
    setUpdating(id);
    try {
      await adminApi.updateUser(id, { [field]: val });
      setUsers(prev => prev.map(u => u.id === id ? { ...u, [field]: val } : u));
    } catch (_) {}
    setUpdating(null);
  };

  return (
    <div className="admin-card">
      <div className="admin-filters">
        <input
          className="admin-input"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search username or email..."
        />
        <select className="admin-select" value={role} onChange={e => setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="moderator">Moderator</option>
          <option value="user">User</option>
        </select>
      </div>

      {loading
        ? <div className="admin-loading"><Spin /> Loading users...</div>
        : users.length === 0
          ? <div className="admin-empty">No users found.</div>
          : (
            <div className="admin-table-wrap">
              <table className="admin-tbl">
                <thead>
                  <tr>
                    <th>Username</th><th>Email</th><th>Role</th><th>Posts</th>
                    <th>Flagged</th><th>Blocked</th><th>Joined</th><th>Active</th><th>Moderator</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td style={{ color: '#7353F6', fontWeight: 600 }}>@{u.username}</td>
                      <td style={{ color: '#6b7280' }}>{u.email}</td>
                      <td>
                        {u.is_admin
                          ? <span className="adm-badge adm-badge-admin">Admin</span>
                          : u.is_moderator
                            ? <span className="adm-badge adm-badge-moderator">Moderator</span>
                            : <span className="adm-badge adm-badge-user">User</span>
                        }
                      </td>
                      <td>{u.post_count}</td>
                      <td style={{ color: '#d97706', fontWeight: 600 }}>{u.flagged}</td>
                      <td style={{ color: '#ef4444', fontWeight: 600 }}>{u.blocked}</td>
                      <td style={{ color: '#9ca3af', whiteSpace: 'nowrap' }}>{fmt(u.joined)}</td>
                      <td>
                        <button
                          disabled={updating === u.id || u.is_admin}
                          onClick={() => toggle(u.id, 'is_active', !u.is_active)}
                          className={`admin-action-btn ${u.is_active ? 'admin-action-toggle-on' : 'admin-action-toggle-off'}`}
                        >
                          {u.is_active ? 'Active' : 'Suspended'}
                        </button>
                      </td>
                      <td>
                        <button
                          disabled={updating === u.id || u.is_admin}
                          onClick={() => toggle(u.id, 'is_moderator', !u.is_moderator)}
                          className={`admin-action-btn ${u.is_moderator ? 'admin-action-toggle-on' : 'admin-action-toggle-off'}`}
                        >
                          {u.is_moderator ? 'Yes' : 'No'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      }
    </div>
  );
}

// ── TAB: Reports ──────────────────────────────────────────────────────────────
function ReportsTab() {
  const [reports,  setReports]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [statusF,  setStatusF]  = useState('');
  const [ctypeF,   setCtypeF]   = useState('');
  const [updating, setUpdating] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getReports({ status: statusF, content_type: ctypeF });
      setReports(res.data.results || []);
    } catch (_) {}
    setLoading(false);
  }, [statusF, ctypeF]);

  useEffect(() => { load(); }, [load]);

  const resolve = async (id, status) => {
    setUpdating(id);
    try {
      await adminApi.updateReport(id, status);
      setReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } catch (_) {}
    setUpdating(null);
  };

  return (
    <div className="admin-card">
      <div className="admin-filters">
        <select className="admin-select" value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="REVIEWED">Reviewed</option>
          <option value="RESOLVED">Resolved</option>
          <option value="DISMISSED">Dismissed</option>
        </select>
        <select className="admin-select" value={ctypeF} onChange={e => setCtypeF(e.target.value)}>
          <option value="">All Types</option>
          <option value="post">Post</option>
          <option value="comment">Comment</option>
          <option value="profile">Profile</option>
        </select>
      </div>

      {loading
        ? <div className="admin-loading"><Spin /> Loading reports...</div>
        : reports.length === 0
          ? <div className="admin-empty">No reports found.</div>
          : (
            <div className="admin-table-wrap">
              <table className="admin-tbl">
                <thead>
                  <tr>
                    <th>ID</th><th>Reported By</th><th>Type</th><th>Reason</th>
                    <th>Status</th><th>Reviewed By</th><th>Date</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id}>
                      <td style={{ color: '#9ca3af' }}>#{r.id}</td>
                      <td style={{ color: '#7353F6', fontWeight: 600 }}>@{r.reported_by}</td>
                      <td style={{ textTransform: 'capitalize' }}>{r.content_type}</td>
                      <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#6b7280' }}>{r.reason}</td>
                      <td><SBadge status={r.status} /></td>
                      <td style={{ color: '#9ca3af' }}>{r.reviewed_by ? `@${r.reviewed_by}` : '—'}</td>
                      <td style={{ color: '#9ca3af', whiteSpace: 'nowrap' }}>{fmt(r.created_at)}</td>
                      <td>
                        {r.status === 'PENDING' && (
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button disabled={updating === r.id} onClick={() => resolve(r.id, 'RESOLVED')} className="admin-action-btn admin-action-resolve">Resolve</button>
                            <button disabled={updating === r.id} onClick={() => resolve(r.id, 'DISMISSED')} className="admin-action-btn admin-action-dismiss">Dismiss</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      }
    </div>
  );
}

// ── TAB: Moderation Logs ──────────────────────────────────────────────────────
function ModerationLogsTab() {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusF, setStatusF] = useState('');
  const [modalF,  setModalF]  = useState('');
  const [days,    setDays]    = useState(30);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getModerationLogs({ status: statusF, modality: modalF, days });
      setLogs(res.data.results || []);
    } catch (_) {}
    setLoading(false);
  }, [statusF, modalF, days]);

  useEffect(() => { load(); }, [load]);

  const sevColor = (s) => s === 'HIGH' || s === 'CRITICAL' ? '#ef4444' : s === 'MEDIUM' ? '#d97706' : '#7353F6';

  return (
    <div className="admin-card">
      <div className="admin-filters">
        <select className="admin-select" value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="APPROVED">Approved</option>
          <option value="FLAGGED">Flagged</option>
          <option value="BLOCKED">Blocked</option>
        </select>
        <select className="admin-select" value={modalF} onChange={e => setModalF(e.target.value)}>
          <option value="">All Modalities</option>
          <option value="text">Text</option>
          <option value="image">Image</option>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
        </select>
        <select className="admin-select" value={days} onChange={e => setDays(e.target.value)}>
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {loading
        ? <div className="admin-loading"><Spin /> Loading logs...</div>
        : logs.length === 0
          ? <div className="admin-empty">No logs found.</div>
          : (
            <div className="admin-table-wrap">
              <table className="admin-tbl">
                <thead>
                  <tr>
                    <th>ID</th><th>User</th><th>Modality</th><th>Status</th>
                    <th>Confidence</th><th>Severity</th><th>Reason</th><th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(l => (
                    <tr key={l.id}>
                      <td style={{ color: '#9ca3af' }}>#{l.id}</td>
                      <td style={{ color: '#7353F6', fontWeight: 600 }}>@{l.username}</td>
                      <td style={{ textTransform: 'capitalize' }}>{l.modality}</td>
                      <td><SBadge status={l.status} /></td>
                      <td>{l.confidence?.toFixed(1)}%</td>
                      <td style={{ color: sevColor(l.severity), fontWeight: 600, textTransform: 'capitalize' }}>{l.severity}</td>
                      <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#6b7280' }}>{l.reason || '—'}</td>
                      <td style={{ color: '#9ca3af', whiteSpace: 'nowrap' }}>{fmt(l.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      }
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
const TABS = [
  { id: 'overview', label: 'Overview',       icon: HiChartBar },
  { id: 'users',    label: 'Users',           icon: HiUsers },
  { id: 'reports',  label: 'Reports',         icon: HiFlag },
  { id: 'logs',     label: 'Moderation Logs', icon: HiClipboardList },
];

function AdminDashboardPage() {
  const [tab,     setTab]     = useState('overview');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const { user, logout }      = useAuthStore();
  const navigate              = useNavigate();

  const loadMetrics = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const res = await adminApi.getMetrics();
      setMetrics(res.data);
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load metrics.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadMetrics(); }, [loadMetrics]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-wrap">

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg,#7353F6,#00C0FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HiShieldCheck style={{ width: 22, height: 22, color: '#fff' }} />
          </div>
          <div>
            <h1 style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '1.6rem', letterSpacing: '0.04em', color: '#2C2C2C', margin: 0 }}>
              Admin Dashboard
            </h1>
            <p style={{ fontSize: '0.78rem', color: '#9ca3af', margin: 0 }}>
              Logged in as <strong style={{ color: '#7353F6' }}>@{user?.username}</strong>
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="admin-btn" onClick={loadMetrics}>
            <HiRefresh style={{ width: 15, height: 15 }} /> Refresh
          </button>
          <button className="admin-btn admin-btn-danger" onClick={handleLogout}>
            <HiLogout style={{ width: 15, height: 15 }} /> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`admin-tab ${tab === id ? 'active' : ''}`}
          >
            <Icon style={{ width: 15, height: 15 }} />
            {label}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && <div className="admin-error">{error}</div>}

      {/* Content */}
      {tab === 'overview' && (
        loading
          ? <div className="admin-loading"><Spin /> Loading analytics...</div>
          : <OverviewTab metrics={metrics} />
      )}
      {tab === 'users'   && <UsersTab />}
      {tab === 'reports' && <ReportsTab />}
      {tab === 'logs'    && <ModerationLogsTab />}
    </div>
  );
}

export default AdminDashboardPage;
