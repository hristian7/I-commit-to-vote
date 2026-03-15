'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface StakeholderInput {
  name: string;
  email: string;
  role: string;
  context: string;
}

const emptyStakeholder: StakeholderInput = { name: '', email: '', role: '', context: '' };

export default function ProjectForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stakeholderList, setStakeholderList] = useState<StakeholderInput[]>([
    { ...emptyStakeholder },
    { ...emptyStakeholder },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateStakeholder = (index: number, field: keyof StakeholderInput, value: string) => {
    const updated = [...stakeholderList];
    updated[index] = { ...updated[index], [field]: value };
    setStakeholderList(updated);
  };

  const addStakeholder = () => {
    setStakeholderList([...stakeholderList, { ...emptyStakeholder }]);
  };

  const removeStakeholder = (index: number) => {
    if (stakeholderList.length <= 1) return;
    setStakeholderList(stakeholderList.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const validStakeholders = stakeholderList.filter((s) => s.name && s.email && s.role);
    if (!title.trim() || !description.trim() || validStakeholders.length === 0) {
      setError('Please fill in the project details and at least one stakeholder.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          stakeholderList: validStakeholders,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create project');
      }

      const data = await res.json();
      router.push(`/project/${data.ownerToken}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Project Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Internal CRM Tool"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Project Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what you want to build, the problem it solves, and any key constraints or goals..."
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Stakeholders</h3>
          <button
            type="button"
            onClick={addStakeholder}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            + Add stakeholder
          </button>
        </div>

        {stakeholderList.map((s, i) => (
          <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-gray-50">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Stakeholder {i + 1}</span>
              {stakeholderList.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStakeholder(i)}
                  className="text-sm text-red-500 hover:text-red-700"
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                value={s.name}
                onChange={(e) => updateStakeholder(i, 'name', e.target.value)}
                placeholder="Name"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="email"
                value={s.email}
                onChange={(e) => updateStakeholder(i, 'email', e.target.value)}
                placeholder="Email"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                value={s.role}
                onChange={(e) => updateStakeholder(i, 'role', e.target.value)}
                placeholder="Role (e.g., Sales Lead, CTO)"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <input
              type="text"
              value={s.context}
              onChange={(e) => updateStakeholder(i, 'context', e.target.value)}
              placeholder="Optional context (e.g., 'Has 10 years experience in B2B sales')"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        ))}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Creating project...' : 'Create Project & Generate Interview Links'}
      </button>
    </form>
  );
}
