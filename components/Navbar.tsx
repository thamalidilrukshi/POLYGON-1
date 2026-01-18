import React from 'react';
import { ShieldCheck, Wallet, User, Menu, X } from 'lucide-react';

interface NavbarProps {
  currentAccount: string | null;
  onConnect: () => void;
  setPage: (page: string) => void;
  currentPage: string;
  isSimulation: boolean;
  toggleSimulation: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ 
  currentAccount, 
  onConnect, 
  setPage, 
  currentPage,
  isSimulation,
  toggleSimulation
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const NavLink = ({ page, label }: { page: string, label: string }) => (
    <button
      onClick={() => { setPage(page); setIsOpen(false); }}
      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        currentPage === page 
          ? 'bg-indigo-600 text-white' 
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      {label}
    </button>
  );

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <button onClick={() => setPage('home')} className="flex items-center gap-2">
              <ShieldCheck className="h-8 w-8 text-indigo-600" />
              <span className="font-bold text-xl tracking-tight text-slate-900">CertiChain</span>
            </button>
            <div className="hidden md:ml-8 md:flex md:space-x-4">
              <NavLink page="home" label="Home" />
              <NavLink page="issue" label="Institution Portal" />
              <NavLink page="verify" label="Verify Certificate" />
              <NavLink page="contracts" label="Smart Contracts" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
               <span className={`text-xs px-2 py-1 rounded-full ${isSimulation ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'}`}>
                {isSimulation ? 'Simulation Mode' : 'Live Mode'}
               </span>
               <button onClick={toggleSimulation} className="text-xs text-indigo-600 underline">
                 Switch
               </button>
            </div>
            {currentAccount ? (
              <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-mono text-slate-600">
                  {currentAccount.substring(0, 6)}...{currentAccount.substring(currentAccount.length - 4)}
                </span>
              </div>
            ) : (
              <button
                onClick={onConnect}
                className="hidden md:flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-all shadow-md hover:shadow-lg"
              >
                <Wallet className="h-4 w-4" />
                <span>Connect Wallet</span>
              </button>
            )}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600">
                {isOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 flex flex-col">
            <NavLink page="home" label="Home" />
            <NavLink page="issue" label="Institution Portal" />
            <NavLink page="verify" label="Verify Certificate" />
            <NavLink page="contracts" label="Smart Contracts" />
            {!currentAccount && (
              <button
                onClick={onConnect}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg"
              >
                <Wallet className="h-4 w-4" />
                Connect Wallet
              </button>
            )}
            <button onClick={toggleSimulation} className="mt-2 text-sm text-center text-gray-500 w-full py-2">
              Switch to {isSimulation ? 'Live' : 'Simulation'} Mode
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;