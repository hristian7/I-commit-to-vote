import ProjectForm from '@/components/ProjectForm';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            Async AI Product Architect
          </h1>
          <p className="text-gray-600 max-w-xl mx-auto">
            Replace stakeholder meetings with AI-driven async interviews.
            Gather requirements from everyone in parallel, then get a dev-ready PRD.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <ProjectForm />
        </div>
      </div>
    </div>
  );
}
