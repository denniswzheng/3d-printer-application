import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCreatePrinter } from '../hooks/usePrinters';
import { PRINTER_TYPES, MATERIALS } from '@printconnect/shared';
import type { PrinterType } from '@printconnect/shared';

export default function AddPrinter() {
  const navigate = useNavigate();
  const createPrinter = useCreatePrinter();
  const [form, setForm] = useState({
    name: '',
    printer_type: 'FDM' as PrinterType,
    build_volume_x: '',
    build_volume_y: '',
    build_volume_z: '',
    materials: [] as string[],
    zip_code: '',
  });
  const [error, setError] = useState('');

  const update = (field: string, value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const toggleMaterial = (material: string) => {
    setForm((prev) => ({
      ...prev,
      materials: prev.materials.includes(material)
        ? prev.materials.filter((m) => m !== material)
        : [...prev.materials, material],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await createPrinter.mutateAsync({
        name: form.name,
        printer_type: form.printer_type,
        build_volume_x: parseFloat(form.build_volume_x),
        build_volume_y: parseFloat(form.build_volume_y),
        build_volume_z: parseFloat(form.build_volume_z),
        materials: form.materials,
        zip_code: form.zip_code,
      });
      navigate('/printers');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add printer');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Add Printer</h1>
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4">{error}</div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Printer Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="e.g., Prusa MK4"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Printer Type</label>
          <select
            value={form.printer_type}
            onChange={(e) => update('printer_type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            {PRINTER_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Build Volume (mm)</label>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              required
              min="1"
              placeholder="X"
              value={form.build_volume_x}
              onChange={(e) => update('build_volume_x', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />
            <input
              type="number"
              required
              min="1"
              placeholder="Y"
              value={form.build_volume_y}
              onChange={(e) => update('build_volume_y', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />
            <input
              type="number"
              required
              min="1"
              placeholder="Z"
              value={form.build_volume_z}
              onChange={(e) => update('build_volume_z', e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Materials</label>
          <div className="flex flex-wrap gap-2">
            {MATERIALS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => toggleMaterial(m)}
                className={`px-3 py-1 rounded-full text-sm border ${
                  form.materials.includes(m)
                    ? 'bg-primary-100 border-primary-300 text-primary-700'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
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
          disabled={createPrinter.isPending}
          className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {createPrinter.isPending ? 'Adding...' : 'Add Printer'}
        </button>
      </form>
    </div>
  );
}
