import React, { useState, useEffect, useRef } from 'react';
import { moderationApi } from '../../api/moderationApi';
import { parseError } from '../../utils/errorParser';
import FileUpload from '../../components/common/FileUpload';
import Button     from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';
import ModerationResultPanel from '../../components/moderation/ModerationResultPanel';
import ModerationTabs from '../../components/moderation/ModerationTabs';

const VIDEO_STEPS = [
  { at: 0,  msg: 'Uploading video...' },
  { at: 3,  msg: 'Extracting frames...' },
  { at: 8,  msg: 'Running visual analysis on frames...' },
  { at: 20, msg: 'Analysing audio track...' },
  { at: 35, msg: 'Building final decision...' },
  { at: 50, msg: 'Almost done...' },
];

function VideoModerationPage() {
  const [file,    setFile]    = useState(null);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (loading) {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [loading]);

  const currentStep = loading
    ? [...VIDEO_STEPS].reverse().find(s => elapsed >= s.at)?.msg || VIDEO_STEPS[0].msg
    : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { setError('Please select a video.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const form = new FormData();
      form.append('video', file);
      const res = await moderationApi.moderateVideo(form);
      setResult(res.data.data);
    } catch (e) {
      setError(parseError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper space-y-4 sm:space-y-5">
      <h2 className="section-title">MODERATION</h2>
      <ModerationTabs />
      <div className="card space-y-4">
        <h3 className="font-heading text-fluid-3xl text-graphite">VIDEO ANALYSIS</h3>
        <p className="text-fluid-sm text-gray-400">
          Runs visual frame analysis + audio transcription. Large videos may take 30–60s.
        </p>
        <ErrorAlert message={error} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <FileUpload label="Upload Video" accept="video/*" maxSizeMB={200} onChange={setFile} />
          <Button type="submit" loading={loading} disabled={!file} fullWidth>Analyze Video</Button>
        </form>

        {loading && (
          <div className="rounded-xl bg-palePurple/20 border border-lavender/30 px-4 py-3 space-y-2">
            <div className="flex items-center gap-3">
              <svg className="animate-spin w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              <span className="text-fluid-sm text-primary font-medium">{currentStep}</span>
              <span className="ml-auto text-fluid-xs text-gray-400">{elapsed}s</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-lightGray rounded-full h-1.5">
              <div
                className="h-1.5 rounded-full bg-primary transition-all duration-1000"
                style={{ width: `${Math.min(elapsed * 1.5, 95)}%` }}
              />
            </div>
          </div>
        )}
      </div>
      <ModerationResultPanel result={result} />
    </div>
  );
}

export default VideoModerationPage;
