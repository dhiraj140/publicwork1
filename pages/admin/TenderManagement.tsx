import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tender, TenderStatus } from '../../types';
import { getTenders, deleteTender, updateTender, addTender } from '../../services/tenderService';
import { getAISearchResults } from '../../services/geminiService';
import TenderFormModal from './TenderFormModal';
import { UserContext } from '../../App';

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);
const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
    </svg>
);

const TenderManagement: React.FC = () => {
    const [allTenders, setAllTenders] = useState<Tender[]>([]);
    const [filteredTenders, setFilteredTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [isSearching, setIsSearching] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTender, setEditingTender] = useState<Tender | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const userContext = useContext(UserContext);
    const navigate = useNavigate();

    const fetchTenders = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getTenders();
            setAllTenders(data);
        } catch (error) {
            console.error("Failed to fetch tenders", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTenders();
    }, [fetchTenders]);

    useEffect(() => {
        let tenders = allTenders;
        if (statusFilter !== 'all') {
            tenders = tenders.filter(t => t.status === statusFilter);
        }
        if (searchTerm.trim() === '') {
          setFilteredTenders(tenders);
        }
    }, [statusFilter, allTenders, searchTerm]);


    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            let tenders = allTenders;
            if (statusFilter !== 'all') {
                tenders = tenders.filter(t => t.status === statusFilter);
            }
            setFilteredTenders(tenders);
            return;
        }

        setIsSearching(true);
        try {
            let results = await getAISearchResults(allTenders, searchTerm);
            if (statusFilter !== 'all') {
                results = results.filter(t => t.status === statusFilter);
            }
            setFilteredTenders(results);
        } catch (error) {
            console.error("AI Search failed", error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleDelete = async (tenderId: string) => {
        if (window.confirm("Are you sure you want to delete this tender?")) {
            await deleteTender(tenderId);
            fetchTenders();
        }
    };

    const handleArchive = async (tender: Tender) => {
        if (window.confirm("Are you sure you want to archive this tender?")) {
            await updateTender({ ...tender, status: TenderStatus.ARCHIVED });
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
        setIsSaving(true);
        try {
            if (editingTender) {
                const updatedTender = { ...formData, id: editingTender.id, postedById: editingTender.postedById };
                await updateTender(updatedTender);
            } else {
                if (!userContext?.user) throw new Error("User not found");
                const tenderDataWithPoster = { ...formData, postedById: userContext.user.id };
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
        <>
            <div className="bg-white border border-gray-200 p-4 rounded-lg shadow-sm mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-700">Tender Administration</h3>
                     <button 
                        onClick={() => handleOpenModal(null)}
                        className="mt-4 md:mt-0 flex items-center justify-center gov-button gov-button-primary">
                        <PlusIcon />
                        Create Tender
                    </button>
                </div>
                <div className="mt-4 flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-grow">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon />
                        </div>
                        <input
                            type="text"
                            placeholder="Use AI to search tenders (e.g., 'metro projects over 20M')"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                        <option value="all">All Statuses</option>
                        {Object.values(TenderStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                    <button onClick={handleSearch} disabled={isSearching} className="gov-button gov-button-primary disabled:bg-blue-400">
                        {isSearching ? 'Searching...' : 'Search'}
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
                                <th>Department</th>
                                <th>Status</th>
                                <th>Closing Date</th>
                                <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                           {loading ? (
                                <tr><td colSpan={6} className="text-center p-4">Loading tenders...</td></tr>
                            ) : filteredTenders.length > 0 ? filteredTenders.map(tender => (
                                <tr key={tender.id}>
                                    <td className="text-gray-900 font-medium">{tender.id}</td>
                                    <td className="text-gray-800">{tender.name}</td>
                                    <td className="text-gray-600">{tender.client}</td>
                                    <td>
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[tender.status]}`}>
                                            {tender.status}
                                        </span>
                                    </td>
                                    <td className="text-gray-600">{new Date(tender.endDate).toLocaleDateString()}</td>
                                    <td className="text-right space-x-2">
                                        <button onClick={() => navigate(`/admin/tender/${tender.id}`)} className="gov-button gov-button-secondary">Submissions</button>
                                        <button onClick={() => handleOpenModal(tender)} className="gov-button gov-button-secondary">Edit</button>
                                        <button onClick={() => handleDelete(tender.id)} className="gov-button gov-button-danger">Delete</button>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={6} className="text-center text-gray-500 p-4">No tenders found matching your criteria.</td></tr>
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
        </>
    );
};

export default TenderManagement;
