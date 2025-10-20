import React, { useState, useCallback, useMemo } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ContractorDashboard from './pages/contractor/ContractorDashboard';
import ContractorRegistrationPage from './pages/contractor/RegistrationPage';
import { User, UserRole, Contractor } from './types';
import { Header } from './components/Header';
import { getContractorById } from './services/contractorService';
import TenderPosterDashboard from './pages/tender-poster/TenderPosterDashboard';
import TenderSubmissionsPage from './pages/admin/TenderSubmissionsPage';
import TenderDetailsPage from './pages/TenderDetailsPage';


export const UserContext = React.createContext<{
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
  onRegistrationSuccess: (profile: Contractor) => void;
} | null>(null);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (role: UserRole) => {
    if (role === UserRole.ADMIN) {
      setUser({ id: 'admin01', name: 'Admin User', role: UserRole.ADMIN });
    } else if (role === UserRole.TENDER_POSTER) {
      setUser({ id: 'poster01', name: 'Civil Works Dept.', role: UserRole.TENDER_POSTER });
    } else {
      const contractorId = 'contractor01';
      // In a real app, you'd get the ID from auth. Here, we simulate checking if the mock user is registered.
      try {
        const profile = await getContractorById(contractorId);
        setUser({ 
          id: contractorId, 
          name: profile.name, 
          company: profile.company, 
          role: UserRole.CONTRACTOR, 
          contractorProfile: profile 
        });
      } catch (error) {
        // Not found, user needs to register
        setUser({ id: contractorId, name: 'New Contractor', role: UserRole.CONTRACTOR });
      }
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);
  
  const onRegistrationSuccess = useCallback((profile: Contractor) => {
    setUser(currentUser => currentUser ? {
      ...currentUser,
      name: profile.name,
      company: profile.company,
      contractorProfile: profile,
    } : null);
  }, []);

  const contextValue = useMemo(() => ({ user, login, logout, onRegistrationSuccess }), [user, login, logout, onRegistrationSuccess]);

  const contractorElement = () => {
    if (!user || user.role !== UserRole.CONTRACTOR) return <Navigate to="/login" />;
    return user.contractorProfile ? <ContractorDashboard /> : <Navigate to="/contractor/register" />;
  }
  
  const loggedInRedirect = user 
    ? (user.role === UserRole.ADMIN 
        ? '/admin' 
        : user.role === UserRole.CONTRACTOR 
            ? '/contractor' 
            : '/tender-poster') 
    : '/';

  return (
    <UserContext.Provider value={contextValue}>
      <HashRouter>
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
          <Header />
          <main className="container mx-auto p-4 sm:p-6 lg:p-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={!user ? <LoginPage /> : <Navigate to={loggedInRedirect} />} />
              <Route path="/tender/:tenderId" element={<TenderDetailsPage />} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={user?.role === UserRole.ADMIN ? <AdminDashboard /> : <Navigate to="/login" />} />
              <Route path="/admin/tender/:tenderId" element={user?.role === UserRole.ADMIN ? <TenderSubmissionsPage /> : <Navigate to="/login" />} />

              {/* Contractor Routes */}
              <Route path="/contractor" element={contractorElement()} />
              <Route path="/contractor/register" element={user?.role === UserRole.CONTRACTOR && !user.contractorProfile ? <ContractorRegistrationPage /> : <Navigate to="/contractor" />} />
              
               {/* Tender Poster Routes */}
              <Route path="/tender-poster" element={user?.role === UserRole.TENDER_POSTER ? <TenderPosterDashboard /> : <Navigate to="/login" />} />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </UserContext.Provider>
  );
};

export default App;
