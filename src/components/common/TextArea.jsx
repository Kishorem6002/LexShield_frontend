import React from 'react';

function TextArea({ label, error, className = '', rows = 4, ...props }) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-fluid-sm font-medium text-graphite">{label}</label>
      )}
      <textarea
        rows={rows}
        className={`input-field resize-none ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : ''} ${className}`}
        {...props}
      />
      {error && <p className="text-fluid-xs text-red-500">{error}</p>}
    </div>
  );
}

export default TextArea;
