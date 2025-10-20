import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tender } from '../types';
import { getTenderById } from '../services/tenderService';
import { UserContext } from '../App';

const TenderDetailsPage: React.FC = () => {
    const { tenderId } = useParams<{ tenderId: string }>();
    const [tender, setTender] = useState<Tender | null>(null);
    const [loading, setLoading] = useState(true);
    const userContext = useContext(UserContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTender = async () => {
            if (!tenderId) return;
            setLoading(true);
            try {
                const data = await getTenderById(tenderId);
                setTender(data || null);
            } catch (error) {
                console.error("Failed to fetch tender", error);
                setTender(null);
            } finally {
                setLoading(false);
            }
        };
        fetchTender();
    }, [tenderId]);

    const handleApplyClick = () => {
        if (userContext?.user) {
          navigate(userContext.user.role === 'CONTRACTOR' ? '/contractor' : '/admin');
        } else {
          navigate('/login');
        }
    };

    if (loading) {
        return <div className="text-center p-10">Loading tender details...</div>;
    }

    if (!tender) {
        return <div className="text-center p-10">Tender not found.</div>;
    }
    
    const getButtonText = () => {
        if (!userContext?.user) return "Login to Apply";
        if (userContext.user.role === 'CONTRACTOR') return "Go to Dashboard to Apply";
        return "View Admin Dashboard";
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 max-w-4xl mx-auto">
            <div className="border-b pb-4 mb-6">
                <h1 className="text-3xl font-bold text-gray-800">{tender.name}</h1>
                <p className="mt-1 text-gray-500">
                    Tender Identification Number (TIN): <span className="font-medium text-gray-700">{tender.id}</span>
                </p>
            </div>
            
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h3 className="font-semibold text-gray-700">Department / Client</h3>
                        <p className="text-gray-600">{tender.client}</p>
                    </div>
                     <div>
                        <h3 className="font-semibold text-gray-700">Location</h3>
                        <p className="text-gray-600">{tender.location}</p>
                    </div>
                </div>

                <div>
                    <h3 className="font-semibold text-gray-700">Description</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{tender.description}</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
                     <div>
                        <h3 className="font-semibold text-gray-700">Key Dates</h3>
                        <p className="text-gray-600">
                            <span className="font-medium">Start:</span> {new Date(tender.startDate).toLocaleDateString()}
                        </p>
                         <p className="text-gray-600">
                            <span className="font-medium">End:</span> {new Date(tender.endDate).toLocaleDateString()}
                        </p>
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-700">Financials</h3>
                         <p className="text-gray-600">
                            <span className="font-medium">Estimated Value:</span> 
                            <span className="font-mono ml-2 text-lg">${tender.budget.toLocaleString()}</span>
                        </p>
                    </div>
                     <div>
                        <h3 className="font-semibold text-gray-700">Status</h3>
                        <p className="text-gray-600">{tender.status}</p>
                    </div>
                </div>
                 <div className="pt-6 border-t text-center">
                    <button onClick={handleApplyClick} className="gov-button gov-button-primary w-full md:w-auto">
                       {getButtonText()}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TenderDetailsPage;
