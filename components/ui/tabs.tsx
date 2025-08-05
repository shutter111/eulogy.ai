import React from 'react';

export function Tabs({ children, className = '' }) {
  return <div className={`tabs ${className}`}>{children}</div>;
}

export function TabsList({ children }) {
  return <div className="flex space-x-2 mb-2">{children}</div>;
}

export function TabsTrigger({ value, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200"
    >
      {children}
    </button>
  );
}

export function TabsContent({ children }) {
  return <div className="mb-4">{children}</div>;
}
