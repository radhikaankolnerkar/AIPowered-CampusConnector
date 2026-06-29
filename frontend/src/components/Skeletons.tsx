import React from 'react';

export const CardSkeleton: React.FC = () => (
  <div className="glass-card p-6 rounded-2xl animate-shimmer h-36 w-full"></div>
);

export const ListSkeleton: React.FC = () => (
  <div className="space-y-3 w-full">
    {[1, 2, 3].map((i) => (
      <div key={i} className="glass-card p-4 rounded-xl animate-shimmer h-12 w-full"></div>
    ))}
  </div>
);

export const TableSkeleton: React.FC = () => (
  <div className="glass-card p-6 rounded-2xl space-y-4 w-full">
    <div className="animate-shimmer h-8 w-1/3 rounded-lg"></div>
    <div className="space-y-2">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="animate-shimmer h-10 w-full rounded-md"></div>
      ))}
    </div>
  </div>
);
