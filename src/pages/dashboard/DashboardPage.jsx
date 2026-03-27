import React, { useEffect, useState } from 'react';
import { analyticsApi } from '../../api/analyticsApi';
import { Loader } from '../../components/common/Loader';
import DecisionBadge from '../../components/moderation/DecisionBadge';

function StatCard({ label, value, sub, accent = false }) {
  return (
    <div className={`card flex flex-col gap-1 ${accent ? 'border-primary/30 bg-palePurple/20' : ''}`}>
      <p className="text-fluid-xs text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="font-heading text-4xl text-primary leading-none">{value ?? 0}</p>
      {sub && <p className="text-fluid-xs text-gray-400">{sub}</p>}
    </div>
  );
}

function Bar({ label, value, max, color = 'bg-primary' }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-fluid-xs">
        <span className="text-graphite font-medium capitalize">{label}</span>
        <span className="text-gray-400">{value} ({pct}%)</span>
      </div>
      <div className="w-full bg-lightGray rounded-full h-2">
        <div className={`h-2 rounded-full ${color} transition-all duration-700`}
          style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Activity type label + color
function activityMeta(type) {
  const map = {
    post:        { label: 'Post',        color: 'bg-palePurple text-primary' },
    comment:     { label: 'Comment',     color: 'bg-skyBlue/20 text-graphite' },
    moderation:  { label: 'Moderation',  color: 'bg-lavender/20 text-graphite' },
  };
  return map[type] || { label: type, color: 'bg-lightGray text-graphite' };
}

function DashboardPage() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    analyticsApi.getMyAnalytics()
      .then((r) => setData(r.data.data))
      .catch((e) => setError(e?.response?.data?.message || 'Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading analytics..." />;

  if (error) return (
    <div className="page-wrapper-wide">
      <div className="card border-lavender bg-palePurple/20">
        <p className="text-fluid-sm text-primary">{error}</p>
      </div>
    </div>
  );

  // Exact keys from backend response
  const posts              = data?.posts              || {};
  const interactions       = data?.interactions       || {};
  const moderation         = data?.moderation         || {};
  const notifs             = data?.notifications      || {};
  const recentActivity     = data?.recent_activity    || [];
  const recentNotifications= data?.recent_notifications || [];
  const byModality         = moderation.by_modality   || [];
  const totalMod           = moderation.total_moderated || 0;

  return (
    <div className="page-wrapper-wide space-y-5 sm:space-y-6">
      <h2 className="section-title">ANALYTICS</h2>

      {/* ── Posts ── */}
      <div>
        <p className="text-fluid-xs text-gray-400 uppercase tracking-wide mb-3">Your Posts</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Total Posts" value={posts.total}    accent />
          <StatCard label="Approved"    value={posts.approved} sub="Passed moderation" />
          <StatCard label="Flagged"     value={posts.flagged}  sub="Under review" />
          <StatCard label="Blocked"     value={posts.blocked}  sub="Policy violation" />
        </div>
        {(posts.total > 0) && (
          <div className="card mt-3 space-y-3">
            <Bar label="Approved" value={posts.approved || 0} max={posts.total} color="bg-primary" />
            <Bar label="Flagged"  value={posts.flagged  || 0} max={posts.total} color="bg-lavender" />
            <Bar label="Blocked"  value={posts.blocked  || 0} max={posts.total} color="bg-graphite" />
          </div>
        )}
      </div>

      {/* ── Interactions ── */}
      <div>
        <p className="text-fluid-xs text-gray-400 uppercase tracking-wide mb-3">Interactions</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Likes Received"    value={interactions.likes_received} />
          <StatCard label="Comments Received" value={interactions.comments_received} />
          <StatCard label="Followers"         value={interactions.followers} />
          <StatCard label="Following"         value={interactions.following} />
        </div>
      </div>

      {/* ── Moderation breakdown ── */}
      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-fluid-2xl text-graphite">MODERATION BREAKDOWN</h3>
          <span className="text-fluid-xs text-gray-400">{totalMod} total</span>
        </div>
        {byModality.length === 0 ? (
          <p className="text-fluid-sm text-gray-400 py-4 text-center">
            No moderation data yet. Post content to see your stats.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-fluid-sm">
              <thead>
                <tr className="border-b border-lightGray text-left text-gray-400 text-fluid-xs uppercase">
                  <th className="pb-2 pr-4 font-medium">Modality</th>
                  <th className="pb-2 pr-4 font-medium">Status</th>
                  <th className="pb-2 pr-4 font-medium">Count</th>
                  <th className="pb-2 font-medium">Avg Confidence</th>
                </tr>
              </thead>
              <tbody>
                {byModality.map((s, i) => (
                  <tr key={i} className="border-b border-lightGray last:border-0">
                    <td className="py-2.5 pr-4 capitalize font-medium">{s.modality}</td>
                    <td className="py-2.5 pr-4"><DecisionBadge status={s.status} /></td>
                    <td className="py-2.5 pr-4">{s.count}</td>
                    <td className="py-2.5">
                      {s.avg_confidence != null
                        ? `${Number(s.avg_confidence).toFixed(1)}%`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Safety score + unread ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="card flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-palePurple flex items-center justify-center shrink-0">
            <span className="font-heading text-xl text-primary">
              {moderation.safety_score ?? 100}%
            </span>
          </div>
          <div>
            <p className="text-fluid-sm font-semibold text-graphite">Safety Score</p>
            <p className="text-fluid-xs text-gray-400">
              {(moderation.safety_score ?? 100) >= 90 ? 'Excellent — keep it up!' :
               (moderation.safety_score ?? 100) >= 70 ? 'Good standing' :
               'Needs improvement'}
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-palePurple flex items-center justify-center shrink-0">
            <span className="font-heading text-xl text-primary">{notifs.unread ?? 0}</span>
          </div>
          <div>
            <p className="text-fluid-sm font-semibold text-graphite">Unread Notifications</p>
            <p className="text-fluid-xs text-gray-400">Pending alerts for you</p>
          </div>
        </div>
      </div>

      {/* ── Recent Activity — real data from posts + comments + moderation ── */}
      <div className="card space-y-1">
        <h3 className="font-heading text-fluid-2xl text-graphite mb-3">RECENT ACTIVITY</h3>
        {recentActivity.length === 0 ? (
          <p className="text-fluid-sm text-gray-400 py-4 text-center">
            No activity yet. Start posting to see your activity here.
          </p>
        ) : (
          <div className="divide-y divide-lightGray">
            {recentActivity.map((item, i) => {
              const meta = activityMeta(item.type);
              return (
                <div key={i} className="flex items-start justify-between gap-3 py-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    {/* Type badge */}
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 mt-0.5 ${meta.color}`}>
                      {meta.label}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-fluid-xs font-medium text-graphite capitalize">
                          {item.modality}
                        </span>
                        <DecisionBadge status={item.status} />
                        {item.escalated && (
                          <span className="text-[10px] bg-graphite text-white px-1.5 py-0.5 rounded-full">
                            Escalated
                          </span>
                        )}
                      </div>
                      <p className="text-fluid-xs text-gray-500 mt-0.5 break-words">
                        {item.detail || '—'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-fluid-xs text-gray-400 whitespace-nowrap">{item.created_at}</p>
                    {item.confidence != null && (
                      <p className="text-fluid-xs font-medium text-graphite mt-0.5">
                        {item.confidence}%
                      </p>
                    )}
                    {item.severity && (
                      <p className="text-[10px] text-gray-400">{item.severity}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Recent Notifications ── */}
      {recentNotifications.length > 0 && (
        <div className="card space-y-1">
          <h3 className="font-heading text-fluid-2xl text-graphite mb-3">RECENT NOTIFICATIONS</h3>
          <div className="divide-y divide-lightGray">
            {recentNotifications.map((n, i) => (
              <div key={i} className={`flex items-start justify-between gap-3 py-3
                                       ${!n.is_read ? 'opacity-100' : 'opacity-60'}`}>
                <div className="flex items-center gap-2 min-w-0">
                  {!n.is_read && (
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  )}
                  <p className="text-fluid-sm text-graphite break-words">{n.verb}</p>
                </div>
                <p className="text-fluid-xs text-gray-400 shrink-0 whitespace-nowrap">
                  {n.created_at}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
