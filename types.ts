export interface CertificateData {
  id: string;
  studentName: string;
  studentAddress: string;
  course: string;
  issueDate: number;
  issuer: string;
  isValid: boolean;
  ipfsHash?: string;
}

export enum UserRole {
  GUEST = 'GUEST',
  INSTITUTION = 'INSTITUTION',
  STUDENT = 'STUDENT',
  EMPLOYER = 'EMPLOYER'
}

export interface Web3State {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  provider: any | null;
  signer: any | null;
}