import React, { useState } from 'react';
import { Shield, User, FileText, Database, CheckCircle, AlertCircle } from 'lucide-react';
import { issueCertificate, revokeCertificate } from '../services/web3Service';
import { Web3State } from '../types';
import { CERTIFICATE_NFT_ADDRESS_DEFAULT } from '../constants';

interface Props {
  web3: Web3State;
  onConnect: () => void;
}

const IssueCertificate: React.FC<Props> = ({ web3, onConnect }) => {
  const [formData, setFormData] = useState({
    studentName: '',
    studentAddress: '',
    course: '',
    ipfsHash: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [txHash, setTxHash] = useState('');
  const [revokeId, setRevokeId] = useState('');

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!web3.isConnected || !web3.signer) {
      onConnect();
      return;
    }

    try {
      setStatus('loading');
      // In a real app, you would prompt for the contract address or have it in env
      const contractAddress = CERTIFICATE_NFT_ADDRESS_DEFAULT; 
      
      const result = await issueCertificate(
        contractAddress,
        web3.signer,
        formData.studentAddress,
        formData.studentName,
        formData.course,
        formData.ipfsHash || "QmPlaceholderHash"
      );
      
      setTxHash(result);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  const handleRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!web3.isConnected) {
      onConnect();
      return;
    }
    try {
      setStatus('loading');
      await revokeCertificate(CERTIFICATE_NFT_ADDRESS_DEFAULT, web3.signer, revokeId);
      setStatus('success');
      setTxHash('Revocation Confirmed');
    } catch (err) {
      setStatus('error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Institution Dashboard</h1>
        <p className="text-slate-500 mt-2">Issue tamper-proof certificates on the Polygon blockchain.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Issue Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-6 text-indigo-600">
            <FileText className="h-6 w-6" />
            <h2 className="text-xl font-semibold">Issue New Certificate</h2>
          </div>

          <form onSubmit={handleIssue} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Student Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                placeholder="e.g. John Doe"
                value={formData.studentName}
                onChange={e => setFormData({...formData, studentName: e.target.value})}
              />
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <Shield className="h-3 w-3" /> Will be hashed on-chain for privacy
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Student Wallet Address</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-mono text-sm"
                placeholder="0x..."
                value={formData.studentAddress}
                onChange={e => setFormData({...formData, studentAddress: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Course / Degree</label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                placeholder="e.g. Bachelor of Computer Science"
                value={formData.course}
                onChange={e => setFormData({...formData, course: e.target.value})}
              />
            </div>

             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">IPFS Metadata Hash (Optional)</label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-mono text-sm"
                placeholder="Qm..."
                value={formData.ipfsHash}
                onChange={e => setFormData({...formData, ipfsHash: e.target.value})}
              />
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              {status === 'loading' ? 'Processing...' : 'Mint Certificate'}
            </button>
          </form>
        </div>

        {/* Revoke Form & Status */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
             <div className="flex items-center gap-2 mb-6 text-red-600">
              <AlertCircle className="h-6 w-6" />
              <h2 className="text-xl font-semibold">Revoke Certificate</h2>
            </div>
            <form onSubmit={handleRevoke} className="space-y-4">
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Certificate ID</label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
                  placeholder="Token ID to revoke"
                  value={revokeId}
                  onChange={e => setRevokeId(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="w-full bg-red-50 hover:bg-red-100 text-red-700 font-semibold py-2 rounded-xl border border-red-200 transition-all"
              >
                Revoke Permanently
              </button>
            </form>
          </div>

          {status === 'success' && (
            <div className="bg-green-50 border border-green-200 p-6 rounded-2xl animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <h3 className="font-semibold text-green-800">Transaction Successful</h3>
              </div>
              <p className="text-sm text-green-700 mb-2">The blockchain state has been updated.</p>
              {txHash && (
                <div className="bg-white p-3 rounded border border-green-100 font-mono text-xs text-slate-500 break-all">
                  TX: {txHash}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IssueCertificate;