import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMyJobs } from '../hooks/useJobs';
import { useMyBids } from '../hooks/useBids';
import { usePrinters } from '../hooks/usePrinters';
import { statusLabel, formatCurrency } from '@printconnect/shared';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: myJobs } = useMyJobs();
  const { data: myBids } = useMyBids();
  const { data: myPrinters } = usePrinters();

  const isRequester = user?.role === 'requester' || user?.role === 'both';
  const isOwner = user?.role === 'printer_owner' || user?.role === 'both';

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Welcome, {user?.display_name}</h1>
      <p className="text-gray-600 mb-8">Role: {statusLabel(user?.role || '')}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isRequester && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">My Jobs</h2>
            {!myJobs?.length ? (
              <p className="text-gray-500 mb-4">No jobs posted yet.</p>
            ) : (
              <ul className="space-y-2 mb-4">
                {myJobs.slice(0, 5).map((job) => (
                  <li key={job.id}>
                    <Link to={`/jobs/${job.id}`} className="text-primary-600 hover:underline">
                      {job.title}
                    </Link>
                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {statusLabel(job.status)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link
              to="/jobs/new"
              className="inline-block bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm"
            >
              Post a Job
            </Link>
          </div>
        )}

        {isOwner && (
          <>
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">My Printers</h2>
              {!myPrinters?.length ? (
                <p className="text-gray-500 mb-4">No printers added yet.</p>
              ) : (
                <ul className="space-y-2 mb-4">
                  {myPrinters.map((p) => (
                    <li key={p.id} className="flex justify-between">
                      <span>{p.name}</span>
                      <span className={`text-xs ${p.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/printers/new"
                className="inline-block bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm"
              >
                Add Printer
              </Link>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">My Bids</h2>
              {!myBids?.length ? (
                <p className="text-gray-500 mb-4">No bids placed yet.</p>
              ) : (
                <ul className="space-y-2 mb-4">
                  {myBids.slice(0, 5).map((bid) => (
                    <li key={bid.id}>
                      <Link to={`/jobs/${bid.job_id}`} className="text-primary-600 hover:underline">
                        {bid.job_title || 'Job'}
                      </Link>
                      <span className="ml-2 text-sm text-gray-600">
                        {formatCurrency(bid.price)}
                      </span>
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {statusLabel(bid.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to="/jobs"
                className="inline-block border border-primary-600 text-primary-600 px-4 py-2 rounded-lg hover:bg-primary-50 text-sm"
              >
                Browse Jobs
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
