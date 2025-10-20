import React, { useState, useEffect } from 'react';
import { Tender, TenderStatus } from '../../types';

interface TenderFormModalProps {
  tender: Tender | null;
  onClose: () => void;
  onSave: (data: Omit<Tender, 'id'>) => void;
  isSaving: boolean;
}

const TenderFormModal: React.FC<TenderFormModalProps> = ({ tender, onClose, onSave, isSaving }) => {
  const [formData, setFormData] = useState<Omit<Tender, 'id'>>({
    name: '',
    client: '',
    location: '',
    description: '',
    budget: 0,
    startDate: '',
    endDate: '',
    status: TenderStatus.OPEN,
  });

  useEffect(() => {
    if (tender) {
      setFormData({
        ...tender,
        // Format date for <input type="date"> which expects YYYY-MM-DD
        startDate: tender.startDate ? new Date(tender.startDate).toISOString().split('T')[0] : '',
        endDate: tender.endDate ? new Date(tender.endDate).toISOString().split('T')[0] : '',
      });
    } else {
      // Reset form for new tender
      setFormData({
        name: '',
        client: '',
        location: '',
        description: '',
        budget: 0,
        startDate: '',
        endDate: '',
        status: TenderStatus.OPEN,
        postedById: '',
      });
    }
  }, [tender]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const processedValue = type === 'number' ? parseFloat(value) || 0 : value;
    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 transition-opacity duration-300">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">{tender ? 'Edit Tender Notice' : 'Create New Tender Notice'}</h3>
          {tender && <p className="text-sm text-gray-500">TIN: {tender.id}</p>}
        </div>
        <form id="tender-form" onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-grow space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Tender Name</label>
              <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="client" className="block text-sm font-medium text-gray-700">Department / Client</label>
              <input type="text" name="client" id="client" value={formData.client} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700">Location</label>
            <input type="text" name="location" id="location" value={formData.location} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
            <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={4} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="budget" className="block text-sm font-medium text-gray-700">Estimated Value ($)</label>
              <input type="number" name="budget" id="budget" value={formData.budget} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
              <select name="status" id="status" value={formData.status} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-white focus:ring-blue-500 focus:border-blue-500 sm:text-sm">
                {Object.values(TenderStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
              <input type="date" name="startDate" id="startDate" value={formData.startDate} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
              <input type="date" name="endDate" id="endDate" value={formData.endDate} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
            </div>
          </div>
        </form>
        <div className="p-4 bg-gray-100 border-t flex justify-end space-x-3">
          <button type="button" onClick={onClose} className="gov-button gov-button-secondary">Cancel</button>
          <button type="submit" form="tender-form" disabled={isSaving} className="gov-button gov-button-primary disabled:bg-blue-400">
            {isSaving ? 'Saving...' : 'Save Tender'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TenderFormModal;
