import React, { useContext } from 'react';
import { UserContext } from '../App';
import { UserRole } from '../types';

const AdminIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-4 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const ContractorIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-4 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
);

const PosterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-4 text-purple-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);


const LoginPage: React.FC = () => {
    const userContext = useContext(UserContext);

    if (!userContext) return null;

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)]">
            <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-gray-900">Portal Access</h2>
                <p className="mt-2 text-md text-gray-600">Please select your role to login or register.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
                {/* Admin Login Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center transition-shadow hover:shadow-md">
                    <AdminIcon />
                    <h3 className="text-xl font-semibold text-gray-800">Administrator</h3>
                    <p className="mt-2 text-gray-600 text-sm mb-6 h-20">Manage tenders, review submissions, and oversee the entire process.</p>
                    <button
                        onClick={() => userContext.login(UserRole.ADMIN)}
                        className="w-full gov-button gov-button-primary"
                    >
                        Login as Admin
                    </button>
                </div>

                {/* Contractor Login Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center transition-shadow hover:shadow-md">
                    <ContractorIcon />
                    <h3 className="text-xl font-semibold text-gray-800">Contractor / Bidder</h3>
                    <p className="mt-2 text-gray-600 text-sm mb-6 h-20">View available tenders, submit your bids, and track your application status.</p>
                    <button
                        onClick={() => userContext.login(UserRole.CONTRACTOR)}
                         className="w-full gov-button text-white bg-green-600 hover:bg-green-700 focus:ring-green-500"
                    >
                        Login / Register
                    </button>
                </div>
                 {/* Tender Poster Login Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center transition-shadow hover:shadow-md">
                    <PosterIcon />
                    <h3 className="text-xl font-semibold text-gray-800">Tender Authority</h3>
                    <p className="mt-2 text-gray-600 text-sm mb-6 h-20">Post and manage your organization's tenders for contractors to bid on.</p>
                    <button
                        onClick={() => userContext.login(UserRole.TENDER_POSTER)}
                        className="w-full gov-button text-white bg-purple-600 hover:bg-purple-700 focus:ring-purple-500"
                    >
                        Login as Authority
                    </button>
                </div>
            </div>
             <p className="mt-12 text-gray-500 text-xs">
                This is a demonstration. In a real application, you would be prompted for a username and password.
            </p>
        </div>
    );
};

export default LoginPage;
