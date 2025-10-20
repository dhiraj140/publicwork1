import React, { useState } from 'react';
import TenderManagement from './TenderManagement';
import ContractorManagement from './ContractorManagement';

type Tab = 'tenders' | 'contractors';

const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('tenders');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'tenders':
                return <TenderManagement />;
            case 'contractors':
                return <ContractorManagement />;
            default:
                return null;
        }
    };

    const getTabClass = (tabName: Tab) => 
      `px-4 py-2 font-semibold rounded-t-lg transition-colors text-sm sm:text-base ${
        activeTab === tabName 
        ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
        : 'text-gray-500 hover:text-gray-700'
      }`;


    return (
        <div className="container mx-auto">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-800">Admin Dashboard</h2>
                <div className="mt-4 sm:mt-0 border-b border-gray-200">
                    <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                        <button onClick={() => setActiveTab('tenders')} className={getTabClass('tenders')}>
                           Tender Management
                        </button>
                        <button onClick={() => setActiveTab('contractors')} className={getTabClass('contractors')}>
                           Contractor Management
                        </button>
                    </nav>
                </div>
            </div>
            
            {renderTabContent()}
        </div>
    );
};

export default AdminDashboard;