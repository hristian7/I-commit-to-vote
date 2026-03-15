'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import ChatInterface from '@/components/ChatInterface';

interface InterviewData {
  stakeholder: {
    id: string;
    name: string;
    role: string;
    status: string;
  };
  project: {
    title: string;
    description: string;
  };
  messages: {
    id: string;
    sender: string;
    content: string;
    options: { label: string; text: string }[] | null;
    questionNumber: number;
  }[];
}

export default function InterviewPage() {
  const params = useParams();
  const token = params.token as string;

  const [data, setData] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const res = await fetch(`/api/interviews/${token}`);
        if (!res.ok) throw new Error('Interview not found');
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load interview');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading interview...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Interview Not Found</h2>
          <p className="text-gray-600">This interview link may be invalid or expired.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-white flex flex-col">
      <header className="border-b border-gray-200 px-4 py-3 flex items-center justify-between bg-white">
        <div>
          <h1 className="text-sm font-semibold text-gray-900">
            Async AI Product Architect
          </h1>
          <p className="text-xs text-gray-500">
            Interview for {data.stakeholder.name} ({data.stakeholder.role})
          </p>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <ChatInterface
          token={token}
          stakeholderName={data.stakeholder.name}
          stakeholderRole={data.stakeholder.role}
          projectTitle={data.project.title}
          projectDescription={data.project.description}
          initialMessages={data.messages}
          initialStatus={data.stakeholder.status}
        />
      </div>
    </div>
  );
}
