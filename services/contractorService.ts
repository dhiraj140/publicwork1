import { Contractor } from '../types';

// Mock data to simulate a Google Sheets backend for contractors.
let contractors: Contractor[] = [
  // We start with an empty list. Contractors will be added via registration.
];

export const getContractors = async (): Promise<Contractor[]> => {
  // Simulate network delay
  await new Promise(res => setTimeout(res, 400));
  return [...contractors];
};

export const getContractorById = async (id: string): Promise<Contractor> => {
    await new Promise(res => setTimeout(res, 200));
    const contractor = contractors.find(c => c.id === id);
    if (contractor) {
        return contractor;
    }
    throw new Error('Contractor not found');
};

export const addContractor = async (contractorData: Omit<Contractor, 'id'>, id?: string): Promise<Contractor> => {
  await new Promise(res => setTimeout(res, 300));
  const newContractor: Contractor = {
    ...contractorData,
    id: id || `C${String(Date.now()).slice(-4)}`, // Use provided ID or generate a new one
  };
  
  // Prevent duplicates
  if (contractors.some(c => c.id === newContractor.id)) {
      throw new Error('Contractor with this ID already exists.');
  }

  contractors.push(newContractor);
  return newContractor;
};

export const updateContractor = async (contractorData: Contractor): Promise<Contractor> => {
  await new Promise(res => setTimeout(res, 300));
  const index = contractors.findIndex(c => c.id === contractorData.id);
  if (index !== -1) {
    contractors[index] = contractorData;
    return contractorData;
  }
  throw new Error('Contractor not found');
};

export const deleteContractor = async (contractorId: string): Promise<void> => {
  await new Promise(res => setTimeout(res, 300));
  contractors = contractors.filter(c => c.id !== contractorId);
};