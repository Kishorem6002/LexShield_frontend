import React, { useState, useEffect, useRef } from 'react';
import { moderationApi } from '../../api/moderationApi';
import { parseError } from '../../utils/errorParser';
import FileUpload from '../../components/common/FileUpload';
import Button     from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';
import ModerationResultPanel from '../../components/moderation/ModerationResultPanel';
import ModerationTabs from '../../components/moderation/ModerationTabs';

function ImageModerationPage() {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { setError('Please select an image.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const form = new FormData();
      form.append('image', file);
      const res = await moderationApi.moderateImage(form);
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
        <h3 className="font-heading text-fluid-3xl text-graphite">IMAGE ANALYSIS</h3>
        <ErrorAlert message={error} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <FileUpload label="Upload Image" accept="image/*" maxSizeMB={10} onChange={setFile} />
          <Button type="submit" loading={loading} disabled={!file} fullWidth>Analyze Image</Button>
        </form>
        {loading && (
          <div className="flex items-center gap-3 text-fluid-sm text-gray-500 animate-pulse">
            <svg className="animate-spin w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            <span>Scanning image{elapsed > 3 ? ` — ${elapsed}s` : '...'}</span>
          </div>
        )}
      </div>
      <ModerationResultPanel result={result} />
    </div>
  );
}

export default ImageModerationPage;
