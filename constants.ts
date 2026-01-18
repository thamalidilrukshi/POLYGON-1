// In a real deployment, these would be the addresses of your deployed contracts on Polygon Amoy or Mainnet
export const REGISTRY_ADDRESS_DEFAULT = "0x0000000000000000000000000000000000000000"; 
export const CERTIFICATE_NFT_ADDRESS_DEFAULT = "0x0000000000000000000000000000000000000000";

export const INSTITUTION_REGISTRY_ABI = [
  "function registerInstitution(address _institution) external",
  "function removeInstitution(address _institution) external",
  "function isAuthorized(address _institution) external view returns (bool)",
  "event InstitutionRegistered(address indexed institution)",
  "event InstitutionRemoved(address indexed institution)"
];

export const CERTIFICATE_NFT_ABI = [
  "function issueCertificate(address student, string memory nameHash, string memory course, string memory ipfsHash) external returns (uint256)",
  "function revokeCertificate(uint256 tokenId) external",
  "function getCertificate(uint256 tokenId) external view returns (tuple(address issuer, string studentNameHash, string course, uint256 issueDate, bool isValid, string ipfsHash))",
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
];

// Mock data for simulation mode
export const MOCK_CERTIFICATES = [
  {
    id: "1",
    studentName: "Alice Smith (Hashed)",
    studentAddress: "0x123...abc",
    course: "Bachelor of Computer Science",
    issueDate: Date.now() / 1000 - 86400 * 30, // 30 days ago
    issuer: "0xPolyUniversity",
    isValid: true,
    ipfsHash: "QmHash123..."
  },
  {
    id: "2",
    studentName: "Bob Jones (Hashed)",
    studentAddress: "0x456...def",
    course: "Master of Blockchain Architecture",
    issueDate: Date.now() / 1000 - 86400 * 10,
    issuer: "0xPolyInstitute",
    isValid: false, // Revoked
    ipfsHash: "QmHash456..."
  }
];