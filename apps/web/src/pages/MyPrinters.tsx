import { Link } from 'react-router-dom';
import { usePrinters, useDeletePrinter } from '../hooks/usePrinters';
import { formatBuildVolume } from '@printconnect/shared';

export default function MyPrinters() {
  const { data: printers, isLoading } = usePrinters();
  const deletePrinter = useDeletePrinter();

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Printers</h1>
        <Link
          to="/printers/new"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
        >
          Add Printer
        </Link>
      </div>

      {!printers?.length ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg mb-2">No printers added yet.</p>
          <p>Add your 3D printer to start accepting jobs.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {printers.map((printer) => (
            <div key={printer.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">{printer.name}</h2>
                  <p className="text-gray-600">{printer.printer_type}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    printer.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {printer.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => {
                      if (confirm('Delete this printer?')) deletePrinter.mutate(printer.id);
                    }}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Build Volume</span>
                  <p>{formatBuildVolume(printer.build_volume_x, printer.build_volume_y, printer.build_volume_z)}</p>
                </div>
                <div>
                  <span className="text-gray-500">Materials</span>
                  <p>{printer.materials.join(', ')}</p>
                </div>
                <div>
                  <span className="text-gray-500">Location</span>
                  <p>{printer.zip_code}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
