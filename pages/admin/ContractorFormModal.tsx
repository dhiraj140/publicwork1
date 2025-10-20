import React, { useState, useEffect } from 'react';
import { Contractor } from '../../types';
import { addContractor, updateContractor } from '../../services/contractorService';

interface ContractorFormModalProps {
  contractor: Contractor | null;
  onClose: () => void;
  onSave: () => void;
}

const ContractorFormModal: React.FC<ContractorFormModalProps> = ({ contractor, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    contactInfo: '',
    pan: '',
    gst: '',
    experience: '',
  });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (contractor) {
      setFormData(contractor);
    } else {
      setFormData({
        name: '',
        company: '',
        contactInfo: '',
        pan: '',
        gst: '',
        experience: '',
      });
    }
  }, [contractor]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (contractor) {
        await updateContractor({ ...formData, id: contractor.id });
      } else {
        await addContractor(formData);
      }
      onSave();
    } catch (error) {
      console.error("Failed to save contractor", error);
      // Here you might want to show an error to the user
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-6 border-b">
          <h3 className="text-2xl font-bold text-gray-800">{contractor ? 'Edit Contractor' : 'Register New Contractor'}</h3>
        </div>
        <form onSubmit={handleSubmit} id="contractor-form" className="p-6 overflow-y-auto flex-grow space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Contact Person</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Company Name</label>
              <input type="text" name="company" value={formData.company} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Contact Info</label>
              <input type="text" name="contactInfo" value={formData.contactInfo} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700">PAN Number</label>
              <input type="text" name="pan" value={formData.pan} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700">GST Number</label>
              <input type="text" name="gst" value={formData.gst} onChange={handleChange} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm" />
            </div>
          </div>
           <div>
              <label className="block text-sm font-medium text-gray-700">Experience</label>
              <textarea name="experience" value={formData.experience} onChange={handleChange} rows={3} required className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"></textarea>
            </div>
        </form>
        <div className="p-6 bg-gray-50 border-t flex justify-end space-x-4">
          <button type="button" onClick={onClose} className="px-6 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
          <button type="submit" form="contractor-form" disabled={isSaving} className="px-6 py-2 text-white bg-teal-600 rounded-lg shadow-md hover:bg-teal-700 disabled:bg-teal-300">
            {isSaving ? 'Saving...' : 'Save Contractor'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContractorFormModal;