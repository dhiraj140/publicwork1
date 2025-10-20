import React, { useState, useEffect, useCallback } from 'react';
import { Contractor } from '../../types';
import { getContractors, deleteContractor } from '../../services/contractorService';
import ContractorFormModal from './ContractorFormModal';

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);
const EditIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>;
const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;


const ContractorManagement: React.FC = () => {
    const [contractors, setContractors] = useState<Contractor[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingContractor, setEditingContractor] = useState<Contractor | null>(null);

    const fetchContractors = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getContractors();
            setContractors(data);
        } catch (error) {
            console.error("Failed to fetch contractors", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchContractors();
    }, [fetchContractors]);

    const handleDelete = async (contractorId: string) => {
        if (window.confirm("Are you sure you want to delete this contractor? This action cannot be undone.")) {
            await deleteContractor(contractorId);
            fetchContractors();
        }
    };
    
    const handleOpenModal = (contractor: Contractor | null) => {
        setEditingContractor(contractor);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingContractor(null);
    };

    const handleSave = () => {
        handleCloseModal();
        fetchContractors();
    };


    return (
        <>
            <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-700">Registered Contractors</h3>
                    <button 
                        onClick={() => handleOpenModal(null)}
                        className="mt-4 md:mt-0 flex items-center justify-center px-4 py-2 bg-teal-600 text-white font-semibold rounded-lg shadow-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 transition-colors">
                        <PlusIcon />
                        Register New Contractor
                    </button>
                </div>
            </div>

            {loading ? (
                <p className="text-center text-gray-500">Loading contractors...</p>
            ) : (
                <div className="bg-white rounded-lg shadow-md">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Person</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Info</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">PAN / GST</th>
                                    <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {contractors.length > 0 ? contractors.map(contractor => (
                                    <tr key={contractor.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{contractor.company}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contractor.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contractor.contactInfo}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contractor.pan} / {contractor.gst}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button onClick={() => handleOpenModal(contractor)} className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100"><EditIcon /></button>
                                            <button onClick={() => handleDelete(contractor.id)} className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-gray-100"><DeleteIcon /></button>
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={5} className="text-center py-10 text-gray-500">No contractors registered yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
             {isModalOpen && (
                <ContractorFormModal
                    contractor={editingContractor}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
        </>
    );
};

export default ContractorManagement;