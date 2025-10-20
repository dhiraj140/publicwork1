
export enum UserRole {
  ADMIN = 'ADMIN',
  CONTRACTOR = 'CONTRACTOR',
  TENDER_POSTER = 'TENDER_POSTER',
}

export interface Contractor {
  id: string; // Corresponds to user ID
  name: string;
  company: string;
  contactInfo: string;
  pan: string;
  gst: string;
  experience: string;
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  company?: string;
  contractorProfile?: Contractor;
}

export enum TenderStatus {
  OPEN = 'Open',
  CLOSED = 'Closed',
  IN_REVIEW = 'In Review',
  AWARDED = 'Awarded',
  ARCHIVED = 'Archived',
}

export interface Tender {
  id: string; // Tender Identification Number (TIN)
  name: string;
  client: string; // Represents the department
  location: string;
  description: string;
  budget: number;
  startDate: string;
  endDate: string;
  status: TenderStatus;
  postedById?: string;
}

export enum SubmissionStatus {
  SUBMITTED = 'Submitted',
  IN_REVIEW = 'In Review',
  AWARDED = 'Awarded',
  REJECTED = 'Rejected',
}

export interface Submission {
  id:string;
  tenderId: string;
  contractorId: string;
  submissionDate: string;
  documents: File[];
  bidAmount: number;
  status: SubmissionStatus;
}
