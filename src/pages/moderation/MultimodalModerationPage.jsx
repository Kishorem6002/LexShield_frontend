import React, { useState } from 'react';
import { moderationApi } from '../../api/moderationApi';
import { parseError } from '../../utils/errorParser';
import FileUpload from '../../components/common/FileUpload';
import TextArea   from '../../components/common/TextArea';
import Button     from '../../components/common/Button';
import { ErrorAlert, Loader } from '../../components/common/Loader';
import ModerationResultPanel from '../../components/moderation/ModerationResultPanel';
import ModerationTabs from '../../components/moderation/ModerationTabs';

function MultimodalModerationPage() {
  const [text, setText]       = useState('');
  const [image, setImage]     = useState(null);
  const [video, setVideo]     = useState(null);
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const hasInput = text.trim() || image || video;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasInput) { setError('Provide at least one input.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const form = new FormData();
      if (text.trim()) form.append('text', text);
      if (image) form.append('image', image);
      if (video) form.append('video', video);
      const res = await moderationApi.moderateMultimodal(form);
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
      <div className="card space-y-4 sm:space-y-5">
        <div>
          <h3 className="font-heading text-fluid-3xl text-graphite">MULTIMODAL ANALYSIS</h3>
          <p className="text-fluid-sm text-gray-400 mt-1">
            Combine text, image, and video for cross-modal fusion decision.
          </p>
        </div>
        <ErrorAlert message={error} />
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <TextArea
            label="Text (optional)"
            placeholder="Enter text content..."
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {/* On md+: side by side uploads */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FileUpload label="Image (optional)" accept="image/*" maxSizeMB={10} onChange={setImage} />
            <FileUpload label="Video (optional)" accept="video/*" maxSizeMB={200} onChange={setVideo} />
          </div>
          <Button type="submit" loading={loading} disabled={!hasInput} fullWidth>
            Run Multimodal Analysis
          </Button>
        </form>
        {loading && <Loader text="Running cross-modal analysis..." />}
      </div>
      <ModerationResultPanel result={result} />
    </div>
  );
}

export default MultimodalModerationPage;
