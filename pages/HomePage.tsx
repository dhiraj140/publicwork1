import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Tender, TenderStatus } from '../types';
import { getTenders } from '../services/tenderService';
import { getAISearchResults } from '../services/geminiService';
import { UserContext } from '../App';

const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const Spinner = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


const HomePage: React.FC = () => {
  const [allTenders, setAllTenders] = useState<Tender[]>([]);
  const [filteredTenders, setFilteredTenders] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const fetchAllTenders = async () => {
        setLoading(true);
        try {
            const data = await getTenders();
            setAllTenders(data);
        } catch (error) {
            console.error("Failed to fetch tenders", error);
        } finally {
            setLoading(false);
        }
    };
    fetchAllTenders();
  }, []);
  
  const departments = useMemo(() => {
    const depts = allTenders.map(t => t.client);
    return [...new Set(depts)];
  }, [allTenders]);

  useEffect(() => {
     let tenders = allTenders.filter(t => t.status === TenderStatus.OPEN);
     if (departmentFilter !== 'all') {
         tenders = tenders.filter(t => t.client === departmentFilter);
     }
     if (searchTerm.trim() === '') {
        setFilteredTenders(tenders);
     }
  }, [departmentFilter, allTenders, searchTerm]);


  const handleSearch = async () => {
    let baseTenders = allTenders.filter(t => t.status === TenderStatus.OPEN);
     if (departmentFilter !== 'all') {
         baseTenders = baseTenders.filter(t => t.client === departmentFilter);
     }

    if (!searchTerm.trim()) {
        setFilteredTenders(baseTenders);
        return;
    }

    setIsSearching(true);
    try {
        const results = await getAISearchResults(baseTenders, searchTerm);
        setFilteredTenders(results);
    } catch (error) {
        console.error("AI Search failed", error);
        const query = searchTerm.toLowerCase();
        setFilteredTenders(baseTenders.filter(t => 
            Object.values(t).some(val => 
                String(val).toLowerCase().includes(query)
            )
        ));
    } finally {
        setIsSearching(false);
    }
  };


  return (
    <div className="container mx-auto">
        <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm mb-8">
            <h1 className="text-2xl font-bold text-gray-800">Tender Search</h1>
            <p className="mt-1 text-gray-600">Find and apply for public works tenders.</p>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                 <div className="md:col-span-2">
                    <label htmlFor="ai-search" className="block text-sm font-medium text-gray-700">AI-Powered Search</label>
                    <div className="relative mt-1">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <SearchIcon />
                        </div>
                        <input
                            id="ai-search"
                            type="text"
                            placeholder="e.g., 'highway projects in North City'"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>
                 <div>
                    <label htmlFor="department" className="block text-sm font-medium text-gray-700">Department</label>
                     <select
                        id="department"
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    >
                        <option value="all">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept} value={dept}>{dept}</option>
                        ))}
                    </select>
                </div>
                 <div>
                    <button onClick={handleSearch} disabled={isSearching} className="w-full gov-button gov-button-primary disabled:bg-blue-400 flex items-center justify-center">
                         {isSearching ? <Spinner /> : 'Search Tenders'}
                    </button>
                </div>
            </div>
        </div>

        <div>
            <h2 className="text-xl font-bold text-gray-800 mb-4">Latest Open Tenders</h2>
             <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="overflow-x-auto">
                    <table className="gov-table">
                        <thead>
                            <tr>
                                <th>Tender ID</th>
                                <th>Title</th>
                                <th>Department</th>
                                <th>Closing Date</th>
                                <th className="text-right">Action</th>
                            </tr>
                        </thead>
                         <tbody className="divide-y divide-gray-200">
                             {loading ? (
                                <tr><td colSpan={5} className="text-center p-4">Loading tenders...</td></tr>
                            ) : filteredTenders.length > 0 ? filteredTenders.map(tender => (
                               <tr key={tender.id}>
                                   <td className="text-gray-900 font-medium">{tender.id}</td>
                                   <td className="text-gray-800">{tender.name}</td>
                                   <td className="text-gray-600">{tender.client}</td>
                                   <td className="text-gray-600">{new Date(tender.endDate).toLocaleDateString()}</td>
                                   <td className="text-right">
                                       <Link to={`/tender/${tender.id}`} className="gov-button gov-button-primary">
                                           View
                                       </Link>
                                   </td>
                               </tr>
                            )) : (
                                <tr><td colSpan={5} className="text-center p-4 text-gray-500">No tenders found matching your criteria.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
};
export default HomePage;
