import React from 'react';

function Input({ label, error, hint, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className="text-fluid-sm font-medium text-graphite">{label}</label>
      )}
      <input
        className={`input-field ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-400' : ''} ${className}`}
        {...props}
      />
      {hint  && !error && <p className="text-fluid-xs text-gray-400">{hint}</p>}
      {error && <p className="text-fluid-xs text-red-500">{error}</p>}
    </div>
  );
}

export default Input;
