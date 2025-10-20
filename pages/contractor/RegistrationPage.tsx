import React, { useState, useContext } from 'react';
import { UserContext } from '../../App';
import { addContractor } from '../../services/contractorService';
import { Contractor } from '../../types';

const ContractorRegistrationPage: React.FC = () => {
    const userContext = useContext(UserContext);
    const [formData, setFormData] = useState({
        name: '',
        company: '',
        contactInfo: '',
        pan: '',
        gst: '',
        experience: '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userContext?.user) return;
        
        setIsSaving(true);
        setError('');

        try {
            const newProfile = await addContractor(formData, userContext.user.id);
            userContext.onRegistrationSuccess(newProfile);
            // The App component will handle the redirect.
        } catch (err) {
            setError('Failed to save registration details. Please try again.');
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-150px)]">
            <div className="w-full max-w-2xl bg-white p-8 rounded-2xl shadow-xl">
                <h2 className="text-3xl font-extrabold text-gray-900 text-center">Contractor Registration</h2>
                <p className="mt-2 text-center text-gray-600">Please complete your profile to access the tender dashboard.</p>
                
                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <input type="text" name="name" placeholder="Contact Person Name" required value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                        <input type="text" name="company" placeholder="Company Name" required value={formData.company} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                        <input type="text" name="contactInfo" placeholder="Contact Info (Email/Phone)" required value={formData.contactInfo} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                        <input type="text" name="pan" placeholder="PAN Number" required value={formData.pan} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                        <input type="text" name="gst" placeholder="GST Number" required value={formData.gst} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                     <div>
                        <textarea name="experience" placeholder="Briefly describe your company's experience (e.g., '10+ years in highway construction...')" required value={formData.experience} onChange={handleChange} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"></textarea>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                    
                    <div>
                        <button type="submit" disabled={isSaving} className="w-full py-3 px-4 bg-teal-600 text-white font-semibold rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-all duration-300 disabled:bg-teal-400">
                            {isSaving ? 'Saving...' : 'Complete Registration'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ContractorRegistrationPage;