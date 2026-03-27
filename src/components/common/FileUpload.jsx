import React, { useRef, useState } from 'react';
import { HiUpload, HiX, HiPhotograph, HiFilm } from 'react-icons/hi';

function FileUpload({ label, accept, onChange, maxSizeMB = 200 }) {
  const inputRef            = useRef();
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError]   = useState('');

  const handleFile = (file) => {
    if (!file) return;
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File exceeds ${maxSizeMB}MB limit.`);
      return;
    }
    setError('');
    setFileName(file.name);
    onChange(file);
    if (file.type.startsWith('image/')) {
      setPreview({ type: 'image', url: URL.createObjectURL(file) });
    } else if (file.type.startsWith('video/')) {
      setPreview({ type: 'video', url: URL.createObjectURL(file) });
    } else {
      setPreview({ type: 'file', url: null });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const clear = (e) => {
    e.stopPropagation();
    setPreview(null);
    setFileName('');
    setError('');
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      {label && <label className="text-fluid-sm font-medium text-graphite">{label}</label>}

      {!preview ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          className="upload-zone"
          aria-label="Upload file"
        >
          <HiUpload className="w-7 h-7 sm:w-8 sm:h-8 text-primary mb-2 shrink-0" />
          <p className="text-fluid-sm text-gray-400 text-center text-balance">
            {fileName || 'Tap to upload or drag & drop'}
          </p>
          <p className="text-fluid-xs text-gray-300 mt-1">Max {maxSizeMB}MB</p>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden border border-lightGray bg-lightGray">
          {/* Clear button */}
          <button
            type="button"
            onClick={clear}
            className="absolute top-2 right-2 z-10 bg-graphite/80 text-white rounded-full p-1.5
                       min-h-touch min-w-touch flex items-center justify-center
                       hover:bg-graphite transition-colors"
            aria-label="Remove file"
          >
            <HiX className="w-3.5 h-3.5" />
          </button>

          {preview.type === 'image' && (
            <div className="media-container" style={{ aspectRatio: '16/9' }}>
              <img src={preview.url} alt="preview" className="absolute inset-0 w-full h-full object-contain bg-lightGray" />
            </div>
          )}

          {preview.type === 'video' && (
            <video
              src={preview.url}
              controls
              className="w-full max-h-[40vh] sm:max-h-[50vh] object-contain bg-neutralDark"
            />
          )}

          {preview.type === 'file' && (
            <div className="flex items-center gap-3 p-4">
              <HiFilm className="w-8 h-8 text-primary shrink-0" />
              <p className="text-fluid-sm text-graphite truncate">{fileName}</p>
            </div>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {error && <p className="text-fluid-xs text-red-500">{error}</p>}
    </div>
  );
}

export default FileUpload;
