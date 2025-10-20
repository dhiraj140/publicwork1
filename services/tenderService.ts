import { Tender, TenderStatus } from '../types';

// Mock data to simulate a Google Sheets backend.
let tenders: Tender[] = [
  {
    id: 'T2024001',
    name: 'Highway Expansion Project',
    client: 'National Transport Authority',
    location: 'North City',
    description: 'Expansion of a 20km stretch of the NH-44 highway from 4 lanes to 6 lanes. Requires extensive earthwork, paving, and bridge construction. All bidders must submit proof of handling projects over $10M.',
    budget: 15000000,
    startDate: '2024-08-01',
    endDate: '2024-08-30',
    status: TenderStatus.OPEN,
    postedById: 'admin01',
  },
  {
    id: 'T2024002',
    name: 'Downtown Metro Station Construction',
    client: 'City Metro Corp',
    location: 'Central Business District',
    description: 'Construction of a new underground metro station, including tunneling, structural work, and finishing. Bidders need experience in underground construction.',
    budget: 25000000,
    startDate: '2024-08-10',
    endDate: '2024-09-15',
    status: TenderStatus.OPEN,
    postedById: 'admin01',
  },
  {
    id: 'T2024003',
    name: 'Water Treatment Plant Upgrade',
    client: 'Municipal Water Board',
    location: 'East City',
    description: 'Upgrading the existing water treatment facility to increase capacity by 50%. Includes installation of new filtration systems and pipelines.',
    budget: 8000000,
    startDate: '2024-07-20',
    endDate: '2024-08-25',
    status: TenderStatus.IN_REVIEW,
    postedById: 'admin01',
  },
  {
    id: 'T2024004',
    name: 'Public Library Renovation',
    client: 'City Planning Commission',
    location: 'West City',
    description: 'Complete renovation of the central public library, including structural repairs, interior redesign, and landscaping. The goal is to create a modern, accessible community hub.',
    budget: 3500000,
    startDate: '2024-06-01',
    endDate: '2024-07-15',
    status: TenderStatus.AWARDED,
    postedById: 'admin01',
  },
   {
    id: 'T2024005',
    name: 'Coastal Road Project Phase 2',
    client: 'National Transport Authority',
    location: 'South City',
    description: 'Second phase of the coastal road, focusing on building a 1.5km sea-link bridge and connecting arterial roads. Requires expertise in marine construction.',
    budget: 50000000,
    startDate: '2024-09-01',
    endDate: '2024-10-10',
    status: TenderStatus.OPEN,
    postedById: 'admin01',
  },
  {
    id: 'T2024006',
    name: 'Community Sports Complex',
    client: 'Parks & Recreation Department',
    location: 'Green Valley',
    description: 'Construction of a new community sports complex with a swimming pool, indoor courts, and a synthetic athletic track. The project emphasizes sustainable building practices.',
    budget: 12000000,
    startDate: '2024-05-15',
    endDate: '2024-06-30',
    status: TenderStatus.ARCHIVED,
    postedById: 'admin01',
  },
];

// In a real app, these functions would make API calls to a Google Apps Script backend.
export const getTenders = async (): Promise<Tender[]> => {
  // Simulate network delay
  await new Promise(res => setTimeout(res, 500));
  return [...tenders];
};

export const getTenderById = async (id: string): Promise<Tender | undefined> => {
    await new Promise(res => setTimeout(res, 100));
    return tenders.find(t => t.id === id);
}

export const addTender = async (tenderData: Omit<Tender, 'id'>): Promise<Tender> => {
  await new Promise(res => setTimeout(res, 300));
  const newTender: Tender = {
    ...tenderData,
    id: `T${String(Date.now()).slice(-6)}`, // Simple unique ID generation
  };
  tenders.push(newTender);
  return newTender;
};

export const updateTender = async (tenderData: Tender): Promise<Tender> => {
  await new Promise(res => setTimeout(res, 300));
  const index = tenders.findIndex(t => t.id === tenderData.id);
  if (index !== -1) {
    tenders[index] = tenderData;
    return tenderData;
  }
  throw new Error('Tender not found');
};

export const deleteTender = async (tenderId: string): Promise<void> => {
  await new Promise(res => setTimeout(res, 300));
  tenders = tenders.filter(t => t.id !== tenderId);
};
