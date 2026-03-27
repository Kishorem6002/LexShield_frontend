import React, { useState } from 'react';
import DecisionBadge from './DecisionBadge';

function ConfidenceBar({ value, label }) {
  const pct = Math.min(Math.max(Math.round(Number(value) * 100), 0), 100);
  const color = pct >= 80 ? 'bg-graphite' : pct >= 50 ? 'bg-lavender' : 'bg-primary';

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-fluid-xs text-gray-500 capitalize truncate max-w-[70%]">{label}</span>
          <span className="text-fluid-xs font-semibold text-graphite ml-2 shrink-0">{pct}%</span>
        </div>
      )}
      <div className="w-full bg-lightGray rounded-full h-1.5 overflow-hidden">
        <div
          className={`h-1.5 rounded-full ${color} transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ResultRow({ label, value }) {
  if (value === undefined || value === null) return null;
  return (
    <div className="result-row">
      <span className="result-row-label">{label}</span>
      <span className="result-row-value">{String(value)}</span>
    </div>
  );
}

function Section({ title, children }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border border-lightGray rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between
                   px-3 py-2.5 sm:px-4 sm:py-3
                   bg-lightGray/50 hover:bg-lightGray transition-colors
                   text-left min-h-touch"
      >
        <span className="text-fluid-xs font-semibold text-gray-500 uppercase tracking-wide">{title}</span>
        <span className="text-gray-400 text-fluid-sm ml-2 shrink-0">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className="px-3 py-2 sm:px-4 sm:py-3 space-y-1">
          {children}
        </div>
      )}
    </div>
  );
}

function ModerationResultPanel({ result }) {
  if (!result) return null;

  const confidence = Number(result.confidence || 0);
  const confPct    = confidence <= 1 ? confidence : confidence / 100;

  return (
    <div className="card space-y-4 mt-4 sm:mt-6 overflow-x-hidden">

      {/* Header — status + badge */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="font-heading text-fluid-3xl text-graphite">MODERATION RESULT</h3>
        <DecisionBadge status={result.status} />
      </div>

      {/* Escalation alert */}
      {result.escalated && (
        <div className="bg-graphite text-white rounded-lg px-3 py-2.5 sm:px-4 sm:py-3
                        flex items-start gap-2 text-fluid-sm">
          <span className="shrink-0 mt-0.5">⚠</span>
          <span>High-confidence violation — Human review required</span>
        </div>
      )}

      {/* Confidence bar */}
      <div className="space-y-1">
        <p className="text-fluid-xs text-gray-400 uppercase tracking-wide">Confidence Score</p>
        <ConfidenceBar value={confPct} />
      </div>

      {/* Core info */}
      <Section title="Analysis">
        <ResultRow label="Modality"   value={result.modality} />
        <ResultRow label="Status"     value={result.status} />
        <ResultRow label="Reason"     value={result.reason} />
        <ResultRow label="Severity"   value={result.severity} />
        <ResultRow label="Risk Level" value={result.risk_level} />
        <ResultRow label="Label"      value={result.label} />
        <ResultRow label="Top Label"  value={result.top_label} />
      </Section>

      {/* Violation categories */}
      {result.categories?.length > 0 && (
        <Section title="Violation Categories">
          <div className="flex flex-wrap gap-1.5 py-1">
            {result.categories.map((cat) => (
              <span key={cat}
                className="bg-palePurple text-primary text-fluid-xs font-semibold
                           px-2.5 py-1 rounded-full border border-lavender/40">
                {cat}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Keyword violations */}
      {result.keyword_hits?.length > 0 && (
        <Section title="Keyword Violations">
          <div className="flex flex-wrap gap-1.5 py-1">
            {result.keyword_hits.map((kw) => (
              <span key={kw} className="badge-blocked">{kw}</span>
            ))}
          </div>
        </Section>
      )}

      {/* Scores */}
      {result.scores && Object.keys(result.scores).length > 0 && (
        <Section title="Scores">
          <div className="space-y-3 py-1">
            {Object.entries(result.scores).map(([k, v]) => (
              <ConfidenceBar key={k} label={k} value={Number(v) / 100} />
            ))}
          </div>
        </Section>
      )}

      {/* Video summary */}
      {result.summary && Object.keys(result.summary).length > 0 && (
        <Section title="Video Summary">
          {Object.entries(result.summary).map(([k, v]) => (
            <ResultRow key={k} label={k.replace(/_/g, ' ')} value={v} />
          ))}
        </Section>
      )}

      {/* Visual moderation */}
      {result.visual_moderation && (
        <Section title="Visual Analysis">
          <ResultRow label="Status" value={result.visual_moderation.status} />
          <ResultRow label="Reason" value={result.visual_moderation.reason} />
          {result.visual_moderation.summary && Object.entries(result.visual_moderation.summary).map(([k, v]) => (
            <ResultRow key={k} label={k.replace(/_/g, ' ')} value={v} />
          ))}
        </Section>
      )}

      {/* Audio moderation */}
      {result.audio_moderation && (
        <Section title="Audio Analysis">
          <ResultRow label="Status"     value={result.audio_moderation.status} />
          <ResultRow label="Reason"     value={result.audio_moderation.reason} />
          {result.audio_moderation.transcript && (
            <div className="py-2">
              <p className="text-fluid-xs text-gray-400 uppercase tracking-wide mb-1">Transcript</p>
              <p className="text-fluid-sm text-graphite bg-lightGray rounded-lg p-2.5 break-words">
                {result.audio_moderation.transcript}
              </p>
            </div>
          )}
        </Section>
      )}

      {/* Cross-modal */}
      {result.cross_modal_inconsistency !== undefined && (
        <Section title="Cross-Modal">
          <ResultRow
            label="Inconsistency"
            value={result.cross_modal_inconsistency ? '⚠ Detected — manual review recommended' : 'None detected'}
          />
        </Section>
      )}

      {/* Multimodal reasons */}
      {result.reasons?.length > 0 && (
        <Section title="Fusion Reasons">
          <ul className="space-y-1.5 py-1">
            {result.reasons.map((r, i) => (
              <li key={i} className="text-fluid-sm text-graphite flex gap-2">
                <span className="text-primary shrink-0">•</span>
                <span className="break-words">{r}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

export default ModerationResultPanel;
