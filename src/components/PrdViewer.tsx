'use client';

import ReactMarkdown from 'react-markdown';

interface PrdViewerProps {
  content: string;
}

export default function PrdViewer({ content }: PrdViewerProps) {
  const downloadPrd = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'PRD.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Product Requirements Document</h2>
        <button
          onClick={downloadPrd}
          className="px-4 py-2 bg-gray-800 text-white rounded-lg text-sm font-medium hover:bg-gray-900 transition-colors"
        >
          Download as Markdown
        </button>
      </div>
      <div className="prose prose-sm max-w-none bg-white border border-gray-200 rounded-lg p-6">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
    </div>
  );
}
