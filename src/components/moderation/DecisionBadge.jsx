import React from 'react';

const MAP = {
  APPROVED: { cls: 'badge-approved', label: '✓ APPROVED' },
  SAFE:     { cls: 'badge-safe',     label: '✓ SAFE' },
  FLAGGED:  { cls: 'badge-flagged',  label: '⚑ FLAGGED' },
  BLOCKED:  { cls: 'badge-blocked',  label: '✕ BLOCKED' },
};

function DecisionBadge({ status }) {
  if (!status) return null;
  const s = MAP[status.toUpperCase()] || { cls: 'badge-approved', label: status };
  return <span className={s.cls}>{s.label}</span>;
}

export default DecisionBadge;
