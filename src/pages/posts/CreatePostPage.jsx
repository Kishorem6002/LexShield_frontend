import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { postsApi } from '../../api/postsApi';
import TextArea   from '../../components/common/TextArea';
import Button     from '../../components/common/Button';
import FileUpload from '../../components/common/FileUpload';
import {
  HiShieldExclamation, HiCheckCircle, HiX,
} from 'react-icons/hi';

const MODALITIES = ['text', 'image', 'video'];

// ── Moderation Rejection Panel ────────────────────────────────────────────
function RejectionPanel({ data, onDismiss }) {
  if (!data) return null;

  const statusColor = data.status === 'BLOCKED'
    ? 'border-graphite bg-graphite/5'
    : 'border-lavender bg-palePurple/30';

  const badgeColor = data.status === 'BLOCKED'
    ? 'bg-graphite text-white'
    : 'bg-lavender text-white';

  return (
    <div className={`rounded-xl border-2 ${statusColor} p-4 space-y-3`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <HiShieldExclamation className="w-5 h-5 text-graphite shrink-0" />
          <p className="text-sm font-semibold text-graphite">
            Content {data.status === 'BLOCKED' ? 'Blocked' : 'Flagged'} by Moderation
          </p>
        </div>
        <button onClick={onDismiss} className="text-gray-400 hover:text-graphite shrink-0">
          <HiX className="w-4 h-4" />
        </button>
      </div>

      {/* Reason */}
      <div className="bg-white rounded-lg px-3 py-2.5 border border-lightGray">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Reason</p>
        <p className="text-sm text-graphite leading-relaxed">{data.reason || 'Content policy violation detected.'}</p>
      </div>

      {/* Keyword hits */}
      {data.keyword_hits?.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1.5">Flagged Keywords</p>
          <div className="flex flex-wrap gap-1.5">
            {data.keyword_hits.map((kw) => (
              <span key={kw} className="bg-graphite text-white text-xs px-2 py-0.5 rounded-full">{kw}</span>
            ))}
          </div>
        </div>
      )}

      {/* Scores row */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white rounded-lg p-2.5 border border-lightGray text-center">
          <p className="text-xs text-gray-400 mb-0.5">Confidence</p>
          <p className="text-sm font-bold text-graphite">{data.confidence_pct || `${data.confidence}%`}</p>
        </div>
        <div className="bg-white rounded-lg p-2.5 border border-lightGray text-center">
          <p className="text-xs text-gray-400 mb-0.5">Severity</p>
          <p className="text-sm font-bold text-graphite">{data.severity} <span className="text-gray-400 font-normal">({data.severity_score}/100)</span></p>
        </div>
        <div className="bg-white rounded-lg p-2.5 border border-lightGray text-center">
          <p className="text-xs text-gray-400 mb-0.5">Status</p>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeColor}`}>
            {data.status}
          </span>
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Please revise your content and try again. Repeated violations may result in account restrictions.
      </p>
    </div>
  );
}

// ── Create Post Page ──────────────────────────────────────────────────────
function CreatePostPage() {
  const { register, handleSubmit, reset } = useForm();
  const [mediaFile,  setMediaFile]  = useState(null);
  const [modality,   setModality]   = useState('text');
  const [loading,    setLoading]    = useState(false);
  const [rejection,  setRejection]  = useState(null);  // moderation rejection data
  const [success,    setSuccess]    = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    setRejection(null);

    try {
      const form = new FormData();
      form.append('caption',  data.caption || '');
      form.append('modality', modality);
      if (mediaFile) form.append('media_file', mediaFile);

      await postsApi.createPost(form);
      setSuccess(true);
      setTimeout(() => navigate('/feed'), 1200);

    } catch (e) {
      const res = e?.response;

      // 422 = moderation rejection
      if (res?.status === 422) {
        const modData = res.data?.errors?.moderation;
        setRejection(modData || {
          status: 'BLOCKED',
          reason: res.data?.message || 'Content policy violation.',
          confidence: 0,
          confidence_pct: '0%',
          severity: 'HIGH',
          severity_score: 75,
        });
      } else {
        // Other errors
        setRejection({
          status: 'ERROR',
          reason: e?.response?.data?.message || e?.message || 'Something went wrong.',
          confidence: 0,
          confidence_pct: '0%',
          severity: 'LOW',
          severity_score: 0,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper space-y-4 sm:space-y-5">
      <h2 className="section-title">CREATE POST</h2>

      {/* Success state */}
      {success && (
        <div className="card flex items-center gap-3 border-primary/30 bg-palePurple/30">
          <HiCheckCircle className="w-6 h-6 text-primary shrink-0" />
          <div>
            <p className="text-sm font-semibold text-primary">Post Published!</p>
            <p className="text-xs text-gray-400">Redirecting to feed...</p>
          </div>
        </div>
      )}

      {/* Rejection panel */}
      {rejection && (
        <RejectionPanel data={rejection} onDismiss={() => setRejection(null)} />
      )}

      <div className="card space-y-4 sm:space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5">

          {/* Caption — always shown */}
          <TextArea
            label="Caption"
            placeholder="What's on your mind?"
            rows={3}
            {...register('caption')}
          />

          {/* Content type */}
          <div>
            <label className="text-fluid-sm font-medium text-graphite block mb-2">
              Content Type
            </label>
            <div className="flex flex-wrap gap-2">
              {MODALITIES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setModality(m); setMediaFile(null); setRejection(null); }}
                  className={`px-3 py-2 xs:px-4 rounded-lg text-fluid-sm font-medium border
                              transition-all min-h-touch
                              ${modality === m
                                ? 'bg-primary text-white border-primary'
                                : 'border-lightGray text-graphite hover:border-primary'}`}
                >
                  {m.charAt(0).toUpperCase() + m.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Media upload */}
          {modality === 'image' && (
            <FileUpload
              label="Upload Image"
              accept="image/*"
              maxSizeMB={10}
              onChange={(f) => { setMediaFile(f); setRejection(null); }}
            />
          )}
          {modality === 'video' && (
            <FileUpload
              label="Upload Video"
              accept="video/*"
              maxSizeMB={200}
              onChange={(f) => { setMediaFile(f); setRejection(null); }}
            />
          )}

          {/* Info note for image/video */}
          {modality !== 'text' && (
            <p className="text-xs text-gray-400 flex items-center gap-1.5">
              <HiShieldExclamation className="w-3.5 h-3.5 shrink-0" />
              Both your caption and {modality} will be analyzed for content safety before publishing.
            </p>
          )}

          <Button
            type="submit"
            loading={loading}
            fullWidth
            disabled={success}
          >
            {loading ? 'Analyzing content...' : 'Publish Post'}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default CreatePostPage;
