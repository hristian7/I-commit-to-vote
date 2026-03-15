'use client';

import { useState } from 'react';

interface Stakeholder {
  id: string;
  name: string;
  email: string;
  role: string;
  token: string;
  status: string;
}

export default function StakeholderList({ stakeholders }: { stakeholders: Stakeholder[] }) {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const copyLink = async (token: string) => {
    const link = `${window.location.origin}/interview/${token}`;
    await navigator.clipboard.writeText(link);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-gray-100 text-gray-700',
      in_progress: 'bg-yellow-100 text-yellow-700',
      completed: 'bg-green-100 text-green-700',
    };
    const labels: Record<string, string> = {
      pending: 'Pending',
      in_progress: 'In Progress',
      completed: 'Completed',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.pending}`}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-3">
      {stakeholders.map((s) => (
        <div
          key={s.id}
          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-white"
        >
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <span className="font-medium text-gray-900">{s.name}</span>
              {statusBadge(s.status)}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {s.role} &middot; {s.email}
            </div>
          </div>
          <button
            onClick={() => copyLink(s.token)}
            className="px-3 py-1.5 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium"
          >
            {copiedToken === s.token ? 'Copied!' : 'Copy Link'}
          </button>
        </div>
      ))}
    </div>
  );
}
