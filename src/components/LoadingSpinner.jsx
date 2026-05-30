import React from 'react';

export default function LoadingSpinner({ message }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 w-full gap-3">
      {/* Style de spinner net et visible */}
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      {message && <p className="text-gray-500 text-sm">{message}</p>}
    </div>
  );
}