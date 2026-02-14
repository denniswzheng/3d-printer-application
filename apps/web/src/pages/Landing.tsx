import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="text-center py-20">
      <h1 className="text-5xl font-bold text-gray-900 mb-6">
        Connect with Local 3D Printers
      </h1>
      <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
        Need something 3D printed? Post a job and let local printer owners bid on it.
        Own a 3D printer? Monetize your idle machine by fulfilling print requests.
      </p>
      <div className="flex justify-center space-x-4">
        {user ? (
          <>
            <Link
              to="/jobs"
              className="bg-primary-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-primary-700"
            >
              Browse Jobs
            </Link>
            <Link
              to="/jobs/new"
              className="border border-primary-600 text-primary-600 px-8 py-3 rounded-lg text-lg hover:bg-primary-50"
            >
              Post a Job
            </Link>
          </>
        ) : (
          <>
            <Link
              to="/register"
              className="bg-primary-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-primary-700"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg hover:bg-gray-50"
            >
              Sign In
            </Link>
          </>
        )}
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
        <div className="p-6">
          <div className="text-3xl mb-3">1</div>
          <h3 className="text-lg font-semibold mb-2">Post a Job</h3>
          <p className="text-gray-600">
            Describe what you need printed, upload your STL file, and set your budget.
          </p>
        </div>
        <div className="p-6">
          <div className="text-3xl mb-3">2</div>
          <h3 className="text-lg font-semibold mb-2">Receive Bids</h3>
          <p className="text-gray-600">
            Local printer owners will bid on your job with their price and timeline.
          </p>
        </div>
        <div className="p-6">
          <div className="text-3xl mb-3">3</div>
          <h3 className="text-lg font-semibold mb-2">Pick Up Locally</h3>
          <p className="text-gray-600">
            Accept a bid, coordinate with the printer owner, and pick up your print.
          </p>
        </div>
      </div>
    </div>
  );
}
