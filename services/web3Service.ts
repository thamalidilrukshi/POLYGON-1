import { ethers } from 'ethers';
import { Web3State, CertificateData } from '../types';
import { CERTIFICATE_NFT_ABI, INSTITUTION_REGISTRY_ABI, MOCK_CERTIFICATES } from '../constants';

declare global {
  interface Window {
    ethereum: any;
  }
}

// We use a simulation mode by default if no wallet is detected or for demo purposes
let isSimulationMode = false;
let mockCertificates = [...MOCK_CERTIFICATES];

export const setSimulationMode = (enabled: boolean) => {
  isSimulationMode = enabled;
};

export const getSimulationMode = () => isSimulationMode;

export const connectWallet = async (): Promise<Web3State> => {
  if (isSimulationMode) {
    return {
      isConnected: true,
      address: "0xSimulatorAddress",
      chainId: 80002, // Polygon Amoy
      provider: null,
      signer: null
    };
  }

  if (typeof window.ethereum !== 'undefined') {
    try {
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const provider = new ethers.providers.Web3Provider(window.ethereum);
      const signer = provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();

      return {
        isConnected: true,
        address,
        chainId: network.chainId,
        provider,
        signer
      };
    } catch (error) {
      console.error("User rejected connection", error);
      throw error;
    }
  } else {
    // Fallback to simulation if no wallet found
    setSimulationMode(true);
    return connectWallet();
  }
};

export const issueCertificate = async (
  contractAddress: string,
  signer: any,
  studentAddress: string,
  studentName: string,
  course: string,
  ipfsHash: string
): Promise<string> => {
  if (isSimulationMode) {
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    const newId = (mockCertificates.length + 1).toString();
    mockCertificates.push({
      id: newId,
      studentName: `Hash(${studentName})`,
      studentAddress,
      course,
      issueDate: Math.floor(Date.now() / 1000),
      issuer: "0xSimulatorAddress",
      isValid: true,
      ipfsHash
    });
    return newId;
  }

  const contract = new ethers.Contract(contractAddress, CERTIFICATE_NFT_ABI, signer);
  // Hash the name client-side before sending
  const nameHash = ethers.utils.id(studentName); 
  const tx = await contract.issueCertificate(studentAddress, nameHash, course, ipfsHash);
  await tx.wait();
  // In a real app, we'd parse the event to get the ID. For now returning 'TX_HASH'
  return "TxConfirmed"; 
};

export const revokeCertificate = async (
  contractAddress: string,
  signer: any,
  tokenId: string
): Promise<boolean> => {
  if (isSimulationMode) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const cert = mockCertificates.find(c => c.id === tokenId);
    if (cert) {
      cert.isValid = false;
      return true;
    }
    throw new Error("Certificate not found");
  }

  const contract = new ethers.Contract(contractAddress, CERTIFICATE_NFT_ABI, signer);
  const tx = await contract.revokeCertificate(tokenId);
  await tx.wait();
  return true;
};

export const fetchCertificate = async (
  contractAddress: string,
  provider: any,
  tokenId: string
): Promise<CertificateData | null> => {
  if (isSimulationMode) {
    await new Promise(resolve => setTimeout(resolve, 800));
    const cert = mockCertificates.find(c => c.id === tokenId);
    return cert || null;
  }

  try {
    const contract = new ethers.Contract(contractAddress, CERTIFICATE_NFT_ABI, provider);
    const data = await contract.getCertificate(tokenId);
    
    // Convert struct array/object to our interface
    return {
      id: tokenId,
      issuer: data.issuer,
      studentName: data.studentNameHash, // It's a hash on-chain
      studentAddress: "Hidden", // Not stored in struct directly in our simplistic interface, but could be looked up via ownerOf
      course: data.course,
      issueDate: data.issueDate.toNumber(),
      isValid: data.isValid,
      ipfsHash: data.ipfsHash
    };
  } catch (e) {
    console.error("Error fetching cert", e);
    return null;
  }
};