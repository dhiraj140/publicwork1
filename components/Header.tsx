import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../App';
import { UserRole } from '../types';

const GovEmblemIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="currentColor" {...props}>
    <path d="M50,10A40,40,0,1,0,90,50,40,40,0,0,0,50,10Zm0,72A32,32,0,1,1,82,50,32,32,0,0,1,50,82Z" />
    <path d="M50,25a2.5,2.5,0,0,0-2.5,2.5V45h5V27.5A2.5,2.5,0,0,0,50,25Z" />
    <path d="M50,55a2.5,2.5,0,0,0,0,5V72.5A2.5,2.5,0,0,0,50,75a2.5,2.5,0,0,0,2.5-2.5V60a2.5,2.5,0,0,0-2.5-5Z" />
    <polygon points="50 50 40 40 30 50 40 60 50 50" />
    <polygon points="50 50 60 40 70 50 60 60 50 50" />
  </svg>
);

export const Header: React.FC = () => {
  const userContext = useContext(UserContext);

  return (
    <header className="bg-white border-b-2 border-gray-200 shadow-sm sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center cursor-pointer">
            <GovEmblemIcon className="h-10 w-10 text-blue-800" />
            <div className="ml-3">
              <h1 className="text-xl font-bold text-gray-800 tracking-tight">
                Public Works
              </h1>
              <p className="text-sm text-gray-500">e-Tendering System</p>
            </div>
          </Link>
          {userContext?.user ? (
            <div className="flex items-center">
              <div className="text-right mr-4">
                <p className="font-semibold text-gray-700">{userContext.user.name}</p>
                <p className="text-sm text-gray-500">
                  {userContext.user.role === UserRole.ADMIN
                    ? 'Administrator'
                    : userContext.user.role === UserRole.TENDER_POSTER
                    ? 'Tender Poster'
                    : `Contractor (${userContext.user.company})`}
                </p>
              </div>
              <button
                onClick={userContext.logout}
                className="gov-button gov-button-secondary"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
               <Link to="/login" className="gov-button gov-button-secondary">
                 Login
               </Link>
               <Link to="/login" className="gov-button gov-button-primary">
                 Register
               </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
