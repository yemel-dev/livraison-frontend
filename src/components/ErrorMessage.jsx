import React from 'react';

export default function ErrorMessage({ message }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-start gap-3 my-4">
      {/* Icône SVG plus moderne et professionnelle */}
      <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className="text-sm font-medium">{message || "Une erreur est survenue."}</span>
    </div>
  );
}