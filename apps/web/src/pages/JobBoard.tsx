import { Link } from 'react-router-dom';
import { useJobs } from '../hooks/useJobs';
import { formatBudgetRange, formatRelativeTime, statusLabel } from '@printconnect/shared';

export default function JobBoard() {
  const { data: jobs, isLoading } = useJobs({ status: 'open' });

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Job Board</h1>
        <Link
          to="/jobs/new"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
        >
          Post a Job
        </Link>
      </div>

      {!jobs?.length ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg mb-2">No open jobs right now.</p>
          <p>Be the first to post a print request!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:border-primary-300 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold mb-1">{job.title}</h2>
                  <p className="text-gray-600 line-clamp-2 mb-3">{job.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Budget: {formatBudgetRange(job.budget_min, job.budget_max)}</span>
                    <span>Zip: {job.zip_code}</span>
                    <span>{job.bid_count || 0} bids</span>
                    <span>{formatRelativeTime(job.created_at)}</span>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                  {statusLabel(job.status)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
