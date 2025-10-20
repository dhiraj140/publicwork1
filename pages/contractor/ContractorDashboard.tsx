import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tender, TenderStatus, Submission, SubmissionStatus } from '../../types';
import { getTenders } from '../../services/tenderService';
import { getAIDocumentSuggestions } from '../../services/geminiService';
import { addSubmission, getSubmissions } from '../../services/submissionService';

// --- Helper & Icon Components ---
const SparklesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 16l-4 4-4-4 5.293-5.293a1 1 0 011.414 0L13 14m3-3l2.293 2.293a1 1 0 010 1.414L13 21l-4-4 5.293-5.293a1 1 0 011.414 0L17 14z" /></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const Spinner = () => <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>;

const submissionStatusColors: { [key in SubmissionStatus]: { text: string; bg: string; border: string } } = {
  [SubmissionStatus.SUBMITTED]: { text: 'text-blue-800', bg: 'bg-blue-100', border: 'border-blue-500' },
  [SubmissionStatus.IN_REVIEW]: { text: 'text-yellow-800', bg: 'bg-yellow-100', border: 'border-yellow-500' },
  [SubmissionStatus.AWARDED]: { text: 'text-green-800', bg: 'bg-green-100', border: 'border-green-500' },
  [SubmissionStatus.REJECTED]: { text: 'text-red-800', bg: 'bg-red-100', border: 'border-red-500' },
};


const ContractorDashboard: React.FC = () => {
    const [tenders, setTenders] = useState<Tender[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTender, setSelectedTender] = useState<Tender | null>(null);
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const navigate = useNavigate();

    const fetchSubmissions = useCallback(async () => {
        try {
            // contractorId 'contractor01' is mocked for this app
            const allSubmissions = await getSubmissions();
            setSubmissions(allSubmissions.filter(s => s.contractorId === 'contractor01'));
        } catch (error) {
            console.error("Failed to fetch submissions", error);
        }
    }, []);

    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true);
            try {
                const tendersData = await getTenders();
                setTenders(tendersData);
                await fetchSubmissions();
            } catch (error) {
                console.error("Failed to fetch data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, [fetchSubmissions]);

    const availableTenders = useMemo(() => 
      tenders.filter(t => t.status === TenderStatus.OPEN && !submissions.some(s => s.tenderId === t.id)), 
    [tenders, submissions]);

    const submittedData = useMemo(() =>
        submissions.map(submission => ({
            submission,
            tender: tenders.find(t => t.id === submission.tenderId)
        })).filter(item => item.tender),
    [tenders, submissions]);

    const handleApply = (tender: Tender) => setSelectedTender(tender);
    const handleCloseApply = () => setSelectedTender(null);

    const handleSubmitBid = async (tenderId: string, documents: File[], bidAmount: number) => {
      try {
        await addSubmission({
          tenderId,
          contractorId: 'contractor01', // Mocked user ID
          documents,
          bidAmount,
        });
        fetchSubmissions(); // Re-fetch submissions to update the list
        setSelectedTender(null);
      } catch (error) {
        console.error("Failed to submit bid", error);
        alert(error);
      }
    }

    return (
        <div className="container mx-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Contractor Dashboard</h2>
            
            <div className="space-y-8">
                {/* Available Tenders Section */}
                <div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-4">Available Tenders for Bidding</h3>
                     <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="gov-table">
                                <thead>
                                    <tr>
                                        <th>Tender ID</th>
                                        <th>Tender Title</th>
                                        <th>Department</th>
                                        <th>Closing Date</th>
                                        <th>Estimated Value</th>
                                        <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {loading ? (
                                        <tr><td colSpan={6} className="text-center p-4">Loading...</td></tr>
                                    ) : availableTenders.length > 0 ? availableTenders.map(tender => (
                                        <tr key={tender.id}>
                                            <td className="text-gray-900 font-medium">{tender.id}</td>
                                            <td className="text-gray-800">{tender.name}</td>
                                            <td className="text-gray-600">{tender.client}</td>
                                            <td className="text-gray-600">{new Date(tender.endDate).toLocaleDateString()}</td>
                                            <td className="text-gray-800 font-mono">${tender.budget.toLocaleString()}</td>
                                            <td className="text-right space-x-2">
                                                 <button onClick={() => navigate(`/tender/${tender.id}`)} className="gov-button gov-button-secondary">Details</button>
                                                 <button onClick={() => handleApply(tender)} className="gov-button gov-button-primary">Apply</button>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan={6} className="text-center text-gray-500 p-4">No new tenders available.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Submitted Tenders Section */}
                <div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-4">My Submitted Bids</h3>
                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                         <div className="overflow-x-auto">
                           <table className="gov-table">
                                <thead>
                                    <tr>
                                        <th>Tender ID</th>
                                        <th>Tender Title</th>
                                        <th>Your Bid Amount</th>
                                        <th>Submitted On</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                     {submittedData.length > 0 ? submittedData.map(({tender, submission}) => (
                                        <tr key={submission.id}>
                                            <td className="text-gray-900 font-medium">{tender!.id}</td>
                                            <td className="text-gray-800">{tender!.name}</td>
                                            <td className="text-gray-800 font-mono">${submission.bidAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                            <td className="text-gray-600">{new Date(submission.submissionDate).toLocaleDateString()}</td>
                                            <td>
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${submissionStatusColors[submission.status].bg} ${submissionStatusColors[submission.status].text}`}>
                                                    {submission.status}
                                                </span>
                                            </td>
                                        </tr>
                                     )) : (
                                         <tr><td colSpan={5} className="text-center text-gray-500 p-4">You have not submitted any bids yet.</td></tr>
                                     )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            
            {selectedTender && <TenderSubmissionModal tender={selectedTender} onClose={handleCloseApply} onSubmit={handleSubmitBid} />}
        </div>
    );
};

interface TenderSubmissionModalProps {
    tender: Tender;
    onClose: () => void;
    onSubmit: (tenderId: string, documents: File[], bidAmount: number) => void;
}

const TenderSubmissionModal: React.FC<TenderSubmissionModalProps> = ({ tender, onClose, onSubmit }) => {
    const [files, setFiles] = useState<File[]>([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [aiSuggestion, setAiSuggestion] = useState<string>('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [bidType, setBidType] = useState<'at_par' | 'below' | 'above'>('at_par');
    const [percentage, setPercentage] = useState<number>(0);
    const [finalBidAmount, setFinalBidAmount] = useState(tender.budget);

    useEffect(() => {
        let newBidAmount = tender.budget;
        const parsedPercentage = isNaN(percentage) ? 0 : percentage;

        if (bidType === 'below') {
            newBidAmount = tender.budget * (1 - parsedPercentage / 100);
        } else if (bidType === 'above') {
            newBidAmount = tender.budget * (1 + parsedPercentage / 100);
        }
        setFinalBidAmount(newBidAmount);

    }, [bidType, percentage, tender.budget]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const selectedFiles = Array.from(event.target.files);
            setFiles([]); 
            setUploadProgress(0);
            setAiSuggestion('');

            if (selectedFiles.length > 0) {
                const interval = setInterval(() => {
                    setUploadProgress(prev => {
                        if (prev >= 100) {
                            clearInterval(interval);
                            setFiles(selectedFiles);
                            return 100;
                        }
                        return prev + 10;
                    });
                }, 50);
            }
        }
    };

    const handleAnalyze = async () => {
        if (files.length === 0) {
            setAiSuggestion("Please upload some documents first for analysis.");
            return;
        }
        setIsAnalyzing(true);
        setAiSuggestion('');
        try {
            const fileNames = files.map(f => f.name);
            const suggestion = await getAIDocumentSuggestions(tender.description, fileNames);
            setAiSuggestion(suggestion);
        } catch (error) {
            setAiSuggestion("Sorry, an error occurred during analysis.");
        } finally {
            setIsAnalyzing(false);
        }
    };
    
    const handleSubmit = () => {
      onSubmit(tender.id, files, finalBidAmount);
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-6 border-b">
                    <h3 className="text-xl font-bold">Submit Bid for: {tender.name}</h3>
                    <p className="text-sm text-gray-500">{tender.client} (TIN: {tender.id})</p>
                </div>
                <div className="p-6 overflow-y-auto flex-grow space-y-6">
                     {/* Bid Calculation Section */}
                    <div>
                        <h4 className="font-semibold text-lg mb-3">Bid Calculation</h4>
                        <div className="border rounded-lg p-4 bg-gray-50 space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="font-semibold text-gray-700">Tender Estimated Value:</span>
                                <span className="font-mono text-xl text-gray-900">${tender.budget.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                                <div className="md:col-span-1">
                                    <label className="block text-sm font-medium text-gray-700">Your Bidding Rate</label>
                                    <select value={bidType} onChange={(e) => setBidType(e.target.value as any)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm">
                                        <option value="at_par">At Par</option>
                                        <option value="below">Below</option>
                                        <option value="above">Above</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                     <label htmlFor="percentage" className="block text-sm font-medium text-gray-700">Percentage (%)</label>
                                    <input 
                                        type="number" 
                                        id="percentage"
                                        value={percentage}
                                        onChange={(e) => setPercentage(parseFloat(e.target.value) || 0)}
                                        disabled={bidType === 'at_par'}
                                        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm disabled:bg-gray-200"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                             <div className="mt-4 flex justify-between items-center bg-white p-3 rounded-md shadow-inner">
                                <span className="font-bold text-gray-800 text-lg">Final Bid Amount:</span>
                                <span className="font-mono text-2xl text-blue-800 font-bold">${finalBidAmount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                            </div>
                        </div>
                    </div>

                    <hr />

                    {/* Document Upload & AI Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <h4 className="font-semibold text-lg mb-2">Upload Documents</h4>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                <label htmlFor="file-upload" className="cursor-pointer text-blue-700 hover:text-blue-800 font-semibold">
                                    <UploadIcon />
                                    {uploadProgress > 0 && uploadProgress < 100 ? 'Uploading...' : 'Select Files'}
                                </label>
                                <input id="file-upload" type="file" multiple onChange={handleFileChange} className="hidden"/>
                                <p className="mt-2 text-xs text-gray-500">PDF, DOC, Excel files accepted.</p>
                            </div>
                            {uploadProgress > 0 && (
                                <div className="mt-4 w-full bg-gray-200 rounded-full h-2.5">
                                    <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-150" style={{width: `${uploadProgress}%`}}></div>
                                </div>
                            )}
                            {files.length > 0 && (
                                <div className="mt-4">
                                    <h5 className="font-semibold text-sm">Selected Files:</h5>
                                    <ul className="list-disc list-inside text-sm text-gray-600 max-h-24 overflow-y-auto">
                                        {files.map(file => <li key={file.name}>{file.name}</li>)}
                                    </ul>
                                </div>
                            )}
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg flex flex-col">
                           <h4 className="font-semibold text-lg text-blue-800 mb-2 flex items-center"><SparklesIcon /> AI Assistant</h4>
                           <p className="text-sm text-blue-700 mb-4">Upload documents and click "Analyze" for AI-powered suggestions to ensure your submission is complete.</p>
                           <button onClick={handleAnalyze} disabled={isAnalyzing || files.length === 0} className="w-full mb-4 gov-button gov-button-primary flex items-center justify-center disabled:bg-blue-400">
                                {isAnalyzing && <Spinner />}
                                <span className={isAnalyzing ? 'ml-2' : ''}>{isAnalyzing ? 'Analyzing...' : 'Analyze Documents'}</span>
                           </button>
                           <div className="flex-grow bg-white rounded shadow-inner p-3 overflow-y-auto min-h-[100px]">
                            {isAnalyzing ? (
                                <div className="text-sm text-gray-500">AI is checking your documents against the tender requirements...</div>
                            ) : (
                                aiSuggestion && <div className="text-sm prose prose-sm max-w-none" dangerouslySetInnerHTML={{__html: aiSuggestion.replace(/\n/g, '<br />') }}></div>
                            )}
                           </div>
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-gray-100 border-t flex justify-end space-x-3">
                    <button onClick={onClose} className="gov-button gov-button-secondary">Cancel</button>
                    <button onClick={handleSubmit} disabled={files.length === 0 || finalBidAmount <= 0} className="gov-button gov-button-success disabled:bg-green-300">Submit Bid</button>
                </div>
            </div>
        </div>
    );
};

export default ContractorDashboard;
