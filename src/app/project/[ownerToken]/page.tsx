'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import StakeholderList from '@/components/StakeholderList';
import PrdViewer from '@/components/PrdViewer';

interface ProjectData {
  project: {
    id: string;
    title: string;
    description: string;
    status: string;
    prdContent: string | null;
    createdAt: string;
  };
  stakeholders: {
    id: string;
    name: string;
    email: string;
    role: string;
    token: string;
    status: string;
  }[];
}

export default function ProjectDashboard() {
  const params = useParams();
  const ownerToken = params.ownerToken as string;

  const [data, setData] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${ownerToken}`);
      if (!res.ok) throw new Error('Project not found');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load project');
    } finally {
      setLoading(false);
    }
  }, [ownerToken]);

  useEffect(() => {
    fetchProject();
    // Poll for status updates every 10 seconds
    const interval = setInterval(fetchProject, 10000);
    return () => clearInterval(interval);
  }, [fetchProject]);

  const generatePrd = async () => {
    setGenerating(true);
    setError('');
    try {
      const res = await fetch(`/api/projects/${ownerToken}/generate-prd`, {
        method: 'POST',
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Failed to generate PRD');
      }
      await fetchProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PRD');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading project...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-600">{error || 'Project not found'}</div>
      </div>
    );
  }

  const allCompleted = data.stakeholders.every((s) => s.status === 'completed');
  const completedCount = data.stakeholders.filter((s) => s.status === 'completed').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{data.project.title}</h1>
          <p className="text-gray-600 mt-1">{data.project.description}</p>
          <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
            <span>{completedCount}/{data.stakeholders.length} interviews completed</span>
            <span className="capitalize">Status: {data.project.status}</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Stakeholder list */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Stakeholders</h2>
          <p className="text-sm text-gray-500 mb-4">
            Share each stakeholder&apos;s unique interview link. They can complete the interview at their own pace.
          </p>
          <StakeholderList stakeholders={data.stakeholders} />
        </div>

        {/* Generate PRD button */}
        {!data.project.prdContent && (
          <div className="mb-8">
            <button
              onClick={generatePrd}
              disabled={!allCompleted || generating}
              className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {generating
                ? 'Generating PRD (this may take a minute)...'
                : allCompleted
                  ? 'Generate PRD'
                  : `Waiting for all interviews to complete (${completedCount}/${data.stakeholders.length})`}
            </button>
          </div>
        )}

        {/* PRD display */}
        {data.project.prdContent && (
          <PrdViewer content={data.project.prdContent} />
        )}
      </div>
    </div>
  );
}
