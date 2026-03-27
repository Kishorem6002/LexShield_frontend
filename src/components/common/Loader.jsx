import React from 'react';

export function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 sm:py-16 gap-3">
      <svg className="animate-spin h-7 w-7 sm:h-8 sm:w-8 text-primary" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
      </svg>
      <p className="text-fluid-sm text-gray-400 text-center">{text}</p>
    </div>
  );
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <div className="bg-palePurple border border-lavender text-primary rounded-lg
                    px-3 py-2.5 sm:px-4 sm:py-3
                    text-fluid-sm font-medium
                    break-words">
      {message}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here', description = '', icon = '📭' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 sm:py-16 gap-2 text-center px-4">
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-palePurple flex items-center justify-center mb-2">
        <span className="text-xl sm:text-2xl">{icon}</span>
      </div>
      <p className="font-heading text-fluid-3xl text-graphite">{title}</p>
      {description && (
        <p className="text-fluid-sm text-gray-400 max-w-xs text-balance">{description}</p>
      )}
    </div>
  );
}
