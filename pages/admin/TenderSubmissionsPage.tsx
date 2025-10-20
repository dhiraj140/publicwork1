import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Tender, Submission, Contractor, SubmissionStatus, TenderStatus } from '../../types';
import { getTenderById, updateTender } from '../../services/tenderService';
import { getSubmissionsByTenderId, updateSubmission } from '../../services/submissionService';
import { getContractors } from '../../services/contractorService';

type SubmissionWithContractor = {
    submission: Submission;
    contractor: Contractor | undefined;
}

const TenderSubmissionsPage: React.FC = () => {
    const { tenderId } = useParams<{ tenderId: string }>();
    const [tender, setTender] = useState<Tender | null>(null);
    const [submissions, setSubmissions] = useState<SubmissionWithContractor[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!tenderId) return;
        setLoading(true);
        try {
            const tenderData = await getTenderById(tenderId);
            if (!tenderData) {
                setTender(null);
                setSubmissions([]);
                return;
            }
            setTender(tenderData);

            const [submissionsData, contractorsData] = await Promise.all([
                getSubmissionsByTenderId(tenderId),
                getContractors()
            ]);
            
            const submissionsWithContractor = submissionsData.map(sub => ({
                submission: sub,
                contractor: contractorsData.find(c => c.id === sub.contractorId)
            }));

            // Sort by bid amount, lowest first
            submissionsWithContractor.sort((a, b) => a.submission.bidAmount - b.submission.bidAmount);
            
            setSubmissions(submissionsWithContractor);
        } catch (error) {
            console.error("Failed to fetch submission data", error);
        } finally {
            setLoading(false);
        }
    }, [tenderId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAward = async (winningSubmission: Submission) => {
        if (!tender || tender.status === TenderStatus.AWARDED) return;

        if (window.confirm(`Are you sure you want to award this tender to ${submissions.find(s => s.submission.id === winningSubmission.id)?.contractor?.company}? This will reject all other bids.`)) {
            setLoading(true);
            try {
                // Update tender status
                await updateTender({ ...tender, status: TenderStatus.AWARDED });
                
                // Update all submissions
                const updatePromises = submissions.map(({ submission }) => {
                    const newStatus = submission.id === winningSubmission.id ? SubmissionStatus.AWARDED : SubmissionStatus.REJECTED;
                    return updateSubmission({ ...submission, status: newStatus });
                });

                await Promise.all(updatePromises);
                
                // Refetch data to show updated statuses
                fetchData();

            } catch (error) {
                console.error("Failed to award tender", error);
                setLoading(false);
            }
        }
    };
    
    const getBidVariance = (bidAmount: number): {text: string; color: string} => {
        if (!tender || tender.budget === 0) return { text: 'N/A', color: 'text-gray-500' };
        const variance = ((bidAmount - tender.budget) / tender.budget) * 100;
        if (variance === 0) return { text: 'At Par', color: 'text-gray-700' };
        const formatted = Math.abs(variance).toFixed(2) + '%';
        if (variance > 0) {
            return { text: `${formatted} Above`, color: 'text-red-600' };
        }
        return { text: `${formatted} Below`, color: 'text-green-600' };
    }

    if (loading) {
        return <div className="text-center p-10">Loading submission data...</div>;
    }

    if (!tender) {
        return <div className="text-center p-10">Tender not found.</div>;
    }
    
    const isAwardable = tender.status === TenderStatus.IN_REVIEW || tender.status === TenderStatus.OPEN;

    return (
        <div className="container mx-auto">
            <Link to="/admin" className="text-blue-700 hover:text-blue-800 mb-4 inline-block">&larr; Back to Tender Management</Link>
            <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm mb-6">
                <h2 className="text-2xl font-bold text-gray-800">{tender.name}</h2>
                <p className="text-sm text-gray-500">Tender Identification Number (TIN): {tender.id}</p>
                <div className="mt-2 text-gray-700 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div><strong>Department:</strong> {tender.client}</div>
                    <div><strong>Location:</strong> {tender.location}</div>
                    <div><strong>Status:</strong> <span className="font-semibold">{tender.status}</span></div>
                    <div><strong>Estimated Value:</strong> <span className="font-mono">${tender.budget.toLocaleString()}</span></div>
                </div>
            </div>

             <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="gov-table">
                            <thead>
                                <tr>
                                    <th>Rank</th>
                                    <th>Contractor</th>
                                    <th className="text-right">Bid Amount</th>
                                    <th className="text-center">Variance</th>
                                    <th className="text-center">Submission Date</th>
                                    <th className="text-center">Status</th>
                                    <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {submissions.length > 0 ? submissions.map((s, index) => {
                                    const variance = getBidVariance(s.submission.bidAmount);
                                    return (
                                     <tr key={s.submission.id} className={`${s.submission.status === SubmissionStatus.AWARDED ? 'bg-green-50' : s.submission.status === SubmissionStatus.REJECTED ? 'bg-red-50 opacity-70' : ''}`}>
                                        <td className="text-gray-900 font-medium">{index + 1}</td>
                                        <td className="text-gray-900 font-medium">{s.contractor?.company || 'Unknown Contractor'}</td>
                                        <td className="text-gray-700 text-right font-mono">${s.submission.bidAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                                        <td className={`text-sm text-center font-semibold ${variance.color}`}>{variance.text}</td>
                                        <td className="text-gray-500 text-center">{new Date(s.submission.submissionDate).toLocaleDateString()}</td>
                                        <td className="font-semibold text-center">{s.submission.status}</td>
                                        <td className="text-right">
                                           {isAwardable && s.submission.status === SubmissionStatus.SUBMITTED && (
                                                <button 
                                                    onClick={() => handleAward(s.submission)}
                                                    className="gov-button gov-button-success"
                                                    disabled={loading}
                                                >
                                                    Award
                                                </button>
                                           )}
                                        </td>
                                    </tr>
                                    )
                                }) : (
                                    <tr>
                                        <td colSpan={7} className="text-center py-10 text-gray-500">No submissions received for this tender yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
        </div>
    );
};

export default TenderSubmissionsPage;
