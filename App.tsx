import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import IssueCertificate from './pages/IssueCertificate';
import VerifyCertificate from './pages/VerifyCertificate';
import ContractsPage from './pages/ContractsPage';
import { Web3State } from './types';
import { connectWallet, setSimulationMode, getSimulationMode } from './services/web3Service';

function App() {
  const [page, setPage] = useState('home');
  const [web3, setWeb3] = useState<Web3State>({
    isConnected: false,
    address: null,
    chainId: null,
    provider: null,
    signer: null
  });
  // Default to simulation enabled for demo purposes so users see functionality immediately
  const [isSimulation, setIsSimulation] = useState(true);

  useEffect(() => {
    setSimulationMode(isSimulation);
    // If simulation is on, auto-connect to mock wallet on load
    if (isSimulation) {
      handleConnect();
    } else {
      // Disconnect visual state if switching to live
      setWeb3(prev => ({ ...prev, isConnected: false, address: null }));
    }
  }, [isSimulation]);

  const handleConnect = async () => {
    try {
      const state = await connectWallet();
      setWeb3(state);
    } catch (e) {
      console.error("Connection failed", e);
    }
  };

  const toggleSimulation = () => {
    setIsSimulation(!isSimulation);
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <Home setPage={setPage} />;
      case 'issue':
        return <IssueCertificate web3={web3} onConnect={handleConnect} />;
      case 'verify':
        return <VerifyCertificate web3={web3} />;
      case 'contracts':
        return <ContractsPage />;
      default:
        return <Home setPage={setPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Navbar 
        currentAccount={web3.address} 
        onConnect={handleConnect} 
        setPage={setPage} 
        currentPage={page}
        isSimulation={isSimulation}
        toggleSimulation={toggleSimulation}
      />
      <main>
        {renderPage()}
      </main>
      <footer className="bg-slate-900 text-slate-400 py-8 mt-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>© 2024 CertiChain. Built on Polygon.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;