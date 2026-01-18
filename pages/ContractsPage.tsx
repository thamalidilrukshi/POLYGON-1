import React from 'react';
import CodeViewer from '../components/CodeViewer';

// We import the raw content to display it. 
// In a real app, you might fetch this or just have it static.
const REGISTRY_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract InstitutionRegistry is Ownable {
    mapping(address => bool) public institutions;

    event InstitutionRegistered(address indexed institution);
    event InstitutionRemoved(address indexed institution);

    constructor() Ownable(msg.sender) {}

    function registerInstitution(address _institution) external onlyOwner {
        institutions[_institution] = true;
        emit InstitutionRegistered(_institution);
    }

    function removeInstitution(address _institution) external onlyOwner {
        institutions[_institution] = false;
        emit InstitutionRemoved(_institution);
    }

    function isAuthorized(address _institution) external view returns (bool) {
        return institutions[_institution];
    }
}`;

const NFT_CODE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IRegistry {
    function isAuthorized(address) external view returns (bool);
}

contract CertificateNFT is ERC721, Ownable {
    IRegistry public registry;
    uint256 private _nextTokenId;

    struct Certificate {
        address issuer;
        string studentNameHash;
        string course;
        uint256 issueDate;
        bool isValid;
        string ipfsHash;
    }

    mapping(uint256 => Certificate) public certificates;

    constructor(address _registry) ERC721("CertiChain", "CERT") Ownable(msg.sender) {
        registry = IRegistry(_registry);
    }

    modifier onlyAuthorized() {
        require(registry.isAuthorized(msg.sender), "Not authorized");
        _;
    }

    function issueCertificate(
        address student, 
        string memory nameHash, 
        string memory course, 
        string memory ipfsHash
    ) external onlyAuthorized returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(student, tokenId);

        certificates[tokenId] = Certificate({
            issuer: msg.sender,
            studentNameHash: nameHash,
            course: course,
            issueDate: block.timestamp,
            isValid: true,
            ipfsHash: ipfsHash
        });

        return tokenId;
    }

    function revokeCertificate(uint256 tokenId) external {
        require(certificates[tokenId].issuer == msg.sender, "Only issuer can revoke");
        certificates[tokenId].isValid = false;
    }

    function getCertificate(uint256 tokenId) external view returns (Certificate memory) {
        return certificates[tokenId];
    }

    // Soulbound Overrides
    function transferFrom(address from, address to, uint256 tokenId) public override(ERC721) {
        revert("Certificates are Soulbound");
    }

    function safeTransferFrom(address from, address to, uint256 tokenId, bytes memory data) public override(ERC721) {
        revert("Certificates are Soulbound");
    }
}`;

const ContractsPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto py-12 px-4">
       <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Smart Contracts</h1>
        <p className="text-slate-500 mt-2">
          The core logic powering CertiChain. Deploy these to Polygon using Remix or Hardhat.
        </p>
      </div>
      
      <CodeViewer title="InstitutionRegistry.sol" code={REGISTRY_CODE} />
      <CodeViewer title="CertificateNFT.sol" code={NFT_CODE} />
      
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
        <h3 className="font-bold text-indigo-900 mb-2">Deployment Instructions</h3>
        <ol className="list-decimal list-inside space-y-2 text-indigo-800 text-sm">
          <li>Deploy <strong>InstitutionRegistry</strong> first.</li>
          <li>Copy the address of the Registry.</li>
          <li>Deploy <strong>CertificateNFT</strong>, passing the Registry address into the constructor.</li>
          <li>As the Admin, call <code>registerInstitution(your_wallet_address)</code> on the Registry contract.</li>
          <li>Update the constants in the frontend code with your new contract addresses.</li>
        </ol>
      </div>
    </div>
  );
};

export default ContractsPage;