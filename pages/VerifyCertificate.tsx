import React, { useState } from 'react';
import { Search, Check, X, Building, Calendar, UserCheck } from 'lucide-react';
import { fetchCertificate } from '../services/web3Service';
import { Web3State, CertificateData } from '../types';
import { CERTIFICATE_NFT_ADDRESS_DEFAULT } from '../constants';

interface Props {
  web3: Web3State;
}

const VerifyCertificate: React.FC<Props> = ({ web3 }) => {
  const [searchId, setSearchId] = useState('');
  const [certData, setCertData] = useState<CertificateData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCertData(null);
    setLoading(true);
    setHasSearched(true);

    try {
      // In simulation mode, provider can be null, service handles it. 
      // In live mode, we default to a read-only provider if wallet not connected, 
      // but for this demo we assume the service handles the "guest" read logic or uses the connected provider.
      
      const provider = web3.provider || new URL('https://rpc-amoy.polygon.technology/'); // Fallback for pure read

      const data = await fetchCertificate(
        CERTIFICATE_NFT_ADDRESS_DEFAULT,
        provider,
        searchId
      );

      if (data) {
        setCertData(data);
      } else {
        setError("Certificate not found on chain.");
      }
    } catch (err) {
      setError("Failed to fetch data. Ensure you are on Polygon Network.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900">Verify Credential</h1>
        <p className="text-slate-500 mt-2">Instant, trustless verification directly from the Polygon blockchain.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="p-8 bg-slate-50 border-b border-slate-200">
          <form onSubmit={handleVerify} className="relative">
            <input
              type="text"
              className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-0 outline-none text-lg transition"
              placeholder="Enter Certificate ID (e.g. 1)"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
            />
            <Search className="absolute left-4 top-5 text-slate-400 h-6 w-6" />
            <button 
              type="submit"
              disabled={loading}
              className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 rounded-lg font-medium transition disabled:opacity-50"
            >
              {loading ? 'Verifying...' : 'Verify'}
            </button>
          </form>
        </div>

        <div className="p-8 min-h-[300px] flex flex-col justify-center items-center">
          {!hasSearched && (
             <div className="text-center text-slate-400">
               <UserCheck className="h-16 w-16 mx-auto mb-4 opacity-20" />
               <p>Enter a certificate ID above to verify authenticity.</p>
             </div>
          )}

          {error && (
            <div className="text-red-500 flex flex-col items-center">
               <X className="h-12 w-12 mb-2" />
               <p className="font-medium">{error}</p>
            </div>
          )}

          {certData && (
            <div className="w-full animate-fade-in-up">
              <div className={`flex items-center justify-center mb-8 p-4 rounded-xl ${certData.isValid ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {certData.isValid ? (
                  <>
                    <Check className="h-6 w-6 mr-2" />
                    <span className="font-bold text-lg">Valid Certificate</span>
                  </>
                ) : (
                   <>
                    <X className="h-6 w-6 mr-2" />
                    <span className="font-bold text-lg">Revoked / Invalid</span>
                  </>
                )}
              </div>

              <div className="grid gap-6">
                <div className="flex items-start gap-4">
                  <div className="bg-indigo-100 p-3 rounded-lg">
                    <UserCheck className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Student</h3>
                    <p className="text-lg font-semibold text-slate-900">{certData.studentName}</p>
                    <p className="text-xs text-slate-400 font-mono mt-1">Wallet: {certData.studentAddress}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-indigo-100 p-3 rounded-lg">
                    <Building className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Course</h3>
                    <p className="text-lg font-semibold text-slate-900">{certData.course}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-indigo-100 p-3 rounded-lg">
                    <Building className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Issuer</h3>
                    <p className="text-sm font-mono text-slate-700 mt-1 bg-slate-100 px-2 py-1 rounded inline-block">
                      {certData.issuer}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-indigo-100 p-3 rounded-lg">
                    <Calendar className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">Issue Date</h3>
                    <p className="text-lg font-semibold text-slate-900">
                      {new Date(certData.issueDate * 1000).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyCertificate;