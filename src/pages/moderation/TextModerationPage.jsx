import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { moderationApi } from '../../api/moderationApi';
import { parseError } from '../../utils/errorParser';
import TextArea  from '../../components/common/TextArea';
import Button    from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';
import ModerationResultPanel from '../../components/moderation/ModerationResultPanel';
import ModerationTabs from '../../components/moderation/ModerationTabs';

function TextModerationPage() {
  const { register, handleSubmit } = useForm();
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

  const onSubmit = async (data) => {
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await moderationApi.moderateText({ text: data.text, context: { source: 'manual' } });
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
        <h3 className="font-heading text-fluid-3xl text-graphite">TEXT ANALYSIS</h3>
        <ErrorAlert message={error} />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <TextArea
            label="Enter text to analyze"
            placeholder="Type or paste content here..."
            rows={5}
            {...register('text', { required: true })}
          />
          <Button type="submit" loading={loading} fullWidth>Analyze Text</Button>
        </form>
        {loading && (
          <div className="flex items-center gap-3 text-fluid-sm text-gray-500 animate-pulse">
            <svg className="animate-spin w-4 h-4 text-primary shrink-0" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            <span>Running AI analysis{elapsed > 3 ? ` — ${elapsed}s` : '...'}</span>
          </div>
        )}
      </div>
      <ModerationResultPanel result={result} />
    </div>
  );
}

export default TextModerationPage;
