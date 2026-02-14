import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJob, useAcceptBid, useCompleteJob, useConfirmJob } from '../hooks/useJobs';
import { useBidsForJob, useCreateBid } from '../hooks/useBids';
import { usePrinters } from '../hooks/usePrinters';
import { formatBudgetRange, formatCurrency, formatDate, statusLabel } from '@printconnect/shared';

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: job, isLoading } = useJob(id!);
  const { data: bids } = useBidsForJob(id!);
  const { data: myPrinters } = usePrinters();
  const createBid = useCreateBid();
  const acceptBid = useAcceptBid();
  const completeJob = useCompleteJob();
  const confirmJob = useConfirmJob();

  const [showBidForm, setShowBidForm] = useState(false);
  const [bidForm, setBidForm] = useState({
    printer_id: '',
    price: '',
    estimated_days: '',
    message: '',
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  if (!job) {
    return <div className="text-center py-12 text-gray-500">Job not found.</div>;
  }

  const isOwner = job.requester_id === user?.id;
  const canBid = !isOwner && job.status === 'open' && (user?.role === 'printer_owner' || user?.role === 'both');
  const myBid = bids?.find((b) => b.printer_owner_id === user?.id);
  const acceptedBid = bids?.find((b) => b.id === job.accepted_bid_id);
  const isAcceptedOwner = acceptedBid?.printer_owner_id === user?.id;

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createBid.mutateAsync({
      jobId: id!,
      printer_id: bidForm.printer_id,
      price: parseFloat(bidForm.price),
      estimated_days: parseInt(bidForm.estimated_days),
      message: bidForm.message,
    });
    setShowBidForm(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-700 mb-4">
        &larr; Back
      </button>

      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold">{job.title}</h1>
          <span className={`text-xs px-3 py-1 rounded-full ${
            job.status === 'open' ? 'bg-green-100 text-green-700' :
            job.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
            job.status === 'completed' ? 'bg-gray-100 text-gray-700' :
            'bg-red-100 text-red-700'
          }`}>
            {statusLabel(job.status)}
          </span>
        </div>

        <p className="text-gray-700 mb-4 whitespace-pre-wrap">{job.description}</p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Budget</span>
            <p className="font-medium">{formatBudgetRange(job.budget_min, job.budget_max)}</p>
          </div>
          <div>
            <span className="text-gray-500">Location</span>
            <p className="font-medium">{job.zip_code}</p>
          </div>
          <div>
            <span className="text-gray-500">Posted by</span>
            <p className="font-medium">{job.requester_name || 'Unknown'}</p>
          </div>
          <div>
            <span className="text-gray-500">Posted</span>
            <p className="font-medium">{formatDate(job.created_at)}</p>
          </div>
        </div>

        {job.stl_file_url && (
          <div className="mt-4">
            <a href={job.stl_file_url} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline text-sm">
              Download STL File
            </a>
          </div>
        )}

        {/* Action buttons for requester */}
        {isOwner && job.status === 'in_progress' && (
          <div className="mt-4">
            <button
              onClick={() => confirmJob.mutate(job.id)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Confirm Completion
            </button>
          </div>
        )}

        {/* Action buttons for accepted printer owner */}
        {isAcceptedOwner && job.status === 'in_progress' && (
          <div className="mt-4">
            <button
              onClick={() => completeJob.mutate(job.id)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Mark as Complete
            </button>
          </div>
        )}
      </div>

      {/* Bids section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Bids ({bids?.length || 0})</h2>
          {canBid && !myBid && (
            <button
              onClick={() => setShowBidForm(!showBidForm)}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm"
            >
              Place Bid
            </button>
          )}
        </div>

        {showBidForm && (
          <form onSubmit={handleBidSubmit} className="border border-gray-200 rounded-lg p-4 mb-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Printer</label>
              <select
                required
                value={bidForm.printer_id}
                onChange={(e) => setBidForm({ ...bidForm, printer_id: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">Select a printer</option>
                {myPrinters?.filter(p => p.is_active).map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.printer_type})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={bidForm.price}
                  onChange={(e) => setBidForm({ ...bidForm, price: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Est. Days</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={bidForm.estimated_days}
                  onChange={(e) => setBidForm({ ...bidForm, estimated_days: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                required
                rows={3}
                value={bidForm.message}
                onChange={(e) => setBidForm({ ...bidForm, message: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            <button type="submit" className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm">
              Submit Bid
            </button>
          </form>
        )}

        {!bids?.length ? (
          <p className="text-gray-500">No bids yet.</p>
        ) : (
          <div className="space-y-3">
            {bids.map((bid) => (
              <div key={bid.id} className={`border rounded-lg p-4 ${
                bid.status === 'accepted' ? 'border-green-300 bg-green-50' : 'border-gray-200'
              }`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{bid.printer_owner_name || 'Printer Owner'}</p>
                    <p className="text-sm text-gray-500">with {bid.printer_name || 'printer'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg">{formatCurrency(bid.price)}</p>
                    <p className="text-sm text-gray-500">{bid.estimated_days} day{bid.estimated_days !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <p className="text-gray-700 mt-2 text-sm">{bid.message}</p>
                <div className="flex justify-between items-center mt-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    bid.status === 'accepted' ? 'bg-green-100 text-green-700' :
                    bid.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {statusLabel(bid.status)}
                  </span>
                  {isOwner && job.status === 'open' && bid.status === 'pending' && (
                    <button
                      onClick={() => acceptBid.mutate({ jobId: job.id, bidId: bid.id })}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                    >
                      Accept Bid
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
