import React, { useState, useEffect, useCallback, useContext } from 'react';
import { Tender, TenderStatus } from '../../types';
import { getTenders, deleteTender, updateTender, addTender } from '../../services/tenderService';
import TenderFormModal from '../admin/TenderFormModal'; // Reuse the modal
import { UserContext } from '../../App';

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const TenderPosterDashboard: React.FC = () => {
    const [myTenders, setMyTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTender, setEditingTender] = useState<Tender | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    
    const userContext = useContext(UserContext);
    const userId = userContext?.user?.id;

    const fetchTenders = useCallback(async () => {
        if (!userId) return;
        setLoading(true);
        try {
            const allTenders = await getTenders();
            const userTenders = allTenders.filter(t => t.postedById === userId);
            setMyTenders(userTenders);
        } catch (error) {
            console.error("Failed to fetch tenders", error);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchTenders();
    }, [fetchTenders]);

    const handleDelete = async (tenderId: string) => {
        if (window.confirm("Are you sure you want to delete this tender?")) {
            await deleteTender(tenderId);
            fetchTenders();
        }
    };
    
    const handleOpenModal = (tender: Tender | null) => {
        setEditingTender(tender);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTender(null);
    };

    const handleSave = async (formData: Omit<Tender, 'id'>) => {
        if (!userId) {
            console.error("Cannot save tender: user not logged in.");
            return;
        }
        setIsSaving(true);
        try {
            const tenderDataWithPoster = { ...formData, postedById: userId };
            if (editingTender) {
                await updateTender({ ...tenderDataWithPoster, id: editingTender.id });
            } else {
                await addTender(tenderDataWithPoster);
            }
            fetchTenders();
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save tender", error);
        } finally {
            setIsSaving(false);
        }
    };
    
    const statusColors: { [key in TenderStatus]: string } = {
      [TenderStatus.OPEN]: 'bg-green-100 text-green-800',
      [TenderStatus.IN_REVIEW]: 'bg-yellow-100 text-yellow-800',
      [TenderStatus.AWARDED]: 'bg-blue-100 text-blue-800',
      [TenderStatus.CLOSED]: 'bg-red-100 text-red-800',
      [TenderStatus.ARCHIVED]: 'bg-gray-200 text-gray-800',
    };

    return (
        <div className="container mx-auto">
             <div className="bg-white border border-gray-200 p-4 rounded-lg shadow-sm mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-800">My Posted Tenders</h2>
                    <button 
                        onClick={() => handleOpenModal(null)}
                        className="mt-4 md:mt-0 flex items-center justify-center gov-button gov-button-primary">
                        <PlusIcon />
                        Post New Tender
                    </button>
                </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                 <div className="overflow-x-auto">
                    <table className="gov-table">
                        <thead>
                            <tr>
                                <th>TIN</th>
                                <th>Tender Title</th>
                                <th>Status</th>
                                <th>Closing Date</th>
                                <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                           {loading ? (
                                <tr><td colSpan={5} className="text-center p-4">Loading your tenders...</td></tr>
                            ) : myTenders.length > 0 ? myTenders.map(tender => (
                                <tr key={tender.id}>
                                    <td className="text-gray-900 font-medium">{tender.id}</td>
                                    <td className="text-gray-800">{tender.name}</td>
                                    <td>
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[tender.status]}`}>
                                            {tender.status}
                                        </span>
                                    </td>
                                    <td className="text-gray-600">{new Date(tender.endDate).toLocaleDateString()}</td>
                                    <td className="text-right space-x-2">
                                        <button onClick={() => handleOpenModal(tender)} className="gov-button gov-button-secondary">Edit</button>
                                        <button onClick={() => handleDelete(tender.id)} className="gov-button gov-button-danger">Delete</button>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={5} className="text-center text-gray-500 p-4">You haven't posted any tenders yet.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <TenderFormModal
                    tender={editingTender}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                    isSaving={isSaving}
                />
            )}
        </div>
    );
};

export default TenderPosterDashboard;
