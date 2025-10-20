
import { Submission, SubmissionStatus } from '../types';

let submissions: Submission[] = [];

// In a real app, these functions would make API calls to a Google Apps Script backend.
export const getSubmissions = async (): Promise<Submission[]> => {
  await new Promise(res => setTimeout(res, 200));
  return [...submissions];
};

export const getSubmissionsByTenderId = async (tenderId: string): Promise<Submission[]> => {
  await new Promise(res => setTimeout(res, 200));
  return submissions.filter(s => s.tenderId === tenderId);
};

export const addSubmission = async (submissionData: Omit<Submission, 'id' | 'submissionDate' | 'status'>): Promise<Submission> => {
  await new Promise(res => setTimeout(res, 300));
  const newSubmission: Submission = {
    ...submissionData,
    id: `S${String(Date.now()).slice(-4)}`, // Simple unique ID generation
    submissionDate: new Date().toISOString(),
    status: SubmissionStatus.SUBMITTED,
  };
  // Prevent duplicate submissions by the same contractor for the same tender
  const existing = submissions.find(s => s.tenderId === newSubmission.tenderId && s.contractorId === newSubmission.contractorId);
  if (existing) {
    throw new Error('You have already submitted a bid for this tender.');
  }
  submissions.push(newSubmission);
  return newSubmission;
};

export const updateSubmission = async (submissionData: Submission): Promise<Submission> => {
    await new Promise(res => setTimeout(res, 300));
    const index = submissions.findIndex(s => s.id === submissionData.id);
    if (index !== -1) {
      submissions[index] = submissionData;
      return submissionData;
    }
    throw new Error('Submission not found');
};
