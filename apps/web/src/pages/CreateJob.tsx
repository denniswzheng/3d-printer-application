import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreateJob } from '../hooks/useJobs';
import { apiUpload } from '../lib/api';

export default function CreateJob() {
  const navigate = useNavigate();
  const createJob = useCreateJob();
  const [form, setForm] = useState({
    title: '',
    description: '',
    budget_min: '',
    budget_max: '',
    zip_code: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      let stl_file_url: string | undefined;
      if (file) {
        setUploading(true);
        stl_file_url = await apiUpload('/upload/stl', file);
        setUploading(false);
      }

      const job = await createJob.mutateAsync({
        title: form.title,
        description: form.description,
        budget_min: parseFloat(form.budget_min),
        budget_max: parseFloat(form.budget_max),
        zip_code: form.zip_code,
        stl_file_url,
      });

      navigate(`/jobs/${job.id}`);
    } catch (err: any) {
      setUploading(false);
      setError(err.response?.data?.error || 'Failed to create job');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Post a Print Job</h1>
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">{error}</div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="e.g., Custom Phone Stand"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            required
            rows={5}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            placeholder="Describe what you need printed, material preferences, color, etc."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">STL File (optional)</label>
          <input
            type="file"
            accept=".stl"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Min Budget ($)</label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={form.budget_min}
              onChange={(e) => update('budget_min', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Budget ($)</label>
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={form.budget_max}
              onChange={(e) => update('budget_max', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code (for local pickup)</label>
          <input
            type="text"
            required
            pattern="\d{5}"
            value={form.zip_code}
            onChange={(e) => update('zip_code', e.target.value)}
            placeholder="10001"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <button
          type="submit"
          disabled={createJob.isPending || uploading}
          className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {uploading ? 'Uploading file...' : createJob.isPending ? 'Creating...' : 'Post Job'}
        </button>
      </form>
    </div>
  );
}
