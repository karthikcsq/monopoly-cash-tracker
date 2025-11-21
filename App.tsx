import React, { useState, useEffect } from 'react';
import { Player, Transaction, TransactionType } from './types';
import { INITIAL_BALANCE, PASS_GO_AMOUNT, PLAYER_COLORS } from './constants';
import { PlayerCard } from './components/PlayerCard';
import { TransactionModal } from './components/TransactionModal';
import { EditPlayerModal } from './components/EditPlayerModal';
import { HistoryLog } from './components/HistoryLog';
import { AIBanker } from './components/AIBanker';
import { Bot, RotateCcw, Users, History, Plus, AlertTriangle } from 'lucide-react';

// Helper for unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  // --- State ---
  const [players, setPlayers] = useState<Player[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  
  // Modals
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  
  const [selectedPayerId, setSelectedPayerId] = useState<string | undefined>(undefined);
  const [editingPlayer, setEditingPlayer] = useState<Player | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<'players' | 'history'>('players');

  // Setup Initial Players (Demo)
  useEffect(() => {
    // If we wanted persistence, we'd load from localStorage here
    // For now, initialize with 4 dummy players if empty
    if (players.length === 0) {
      setPlayers([
        { id: generateId(), name: 'Player 1', balance: INITIAL_BALANCE, color: PLAYER_COLORS[0] },
        { id: generateId(), name: 'Player 2', balance: INITIAL_BALANCE, color: PLAYER_COLORS[1] },
        { id: generateId(), name: 'Player 3', balance: INITIAL_BALANCE, color: PLAYER_COLORS[2] },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Actions ---

  const handleAddPlayer = () => {
    const newPlayer: Player = {
      id: generateId(),
      name: `Player ${players.length + 1}`,
      balance: INITIAL_BALANCE,
      color: PLAYER_COLORS[players.length % PLAYER_COLORS.length]
    };
    setPlayers([...players, newPlayer]);
    // Optionally open edit modal immediately for the new player
    setEditingPlayer(newPlayer);
    setIsEditModalOpen(true);
  };

  const handleEditPlayerClick = (player: Player) => {
    setEditingPlayer(player);
    setIsEditModalOpen(true);
  };

  const handleSavePlayer = (id: string, name: string) => {
    setPlayers(players.map(p => p.id === id ? { ...p, name } : p));
  };

  const handleDeletePlayer = (id: string) => {
    setPlayers(players.filter(p => p.id !== id));
  };

  const confirmReset = () => {
    setPlayers(players.map(p => ({ ...p, balance: INITIAL_BALANCE })));
    setTransactions([]);
    setIsResetConfirmOpen(false);
  };

  const handlePassGo = (playerId: string) => {
    executeTransaction(TransactionType.PASS_GO, PASS_GO_AMOUNT, undefined, playerId, "Passed Go");
  };

  const openTransferModal = (fromId: string) => {
    setSelectedPayerId(fromId);
    setIsTxModalOpen(true);
  };

  const executeTransaction = (
    type: TransactionType, 
    amount: number, 
    fromId?: string, 
    toId?: string, 
    description?: string
  ) => {
    // 1. Create Transaction Record
    const newTx: Transaction = {
      id: generateId(),
      type,
      amount,
      fromId,
      toId,
      timestamp: Date.now(),
      description
    };

    // 2. Update Balances
    setPlayers(prevPlayers => {
      return prevPlayers.map(p => {
        let newBalance = p.balance;
        if (p.id === fromId) newBalance -= amount;
        if (p.id === toId) newBalance += amount;
        return { ...p, balance: newBalance };
      });
    });

    // 3. Add to History
    setTransactions(prev => [newTx, ...prev]);
  };

  return (
    <div className="min-h-screen bg-monopoly-dark flex flex-col md:flex-row">
      
      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isAiOpen ? 'md:mr-96' : ''}`}>
        
        {/* Top Bar */}
        <header className="bg-gray-900 border-b border-gray-800 p-4 flex justify-between items-center sticky top-0 z-30 backdrop-blur-md bg-opacity-90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-monopoly-green rounded-lg flex items-center justify-center text-black font-bold text-xl shadow-[0_0_15px_rgba(46,204,113,0.4)]">
              $
            </div>
            <h1 className="text-xl font-bold text-white hidden sm:block">MonoBanker</h1>
          </div>

          <div className="flex items-center gap-2">
             <button 
              onClick={handleAddPlayer}
              className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm border border-gray-700"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Add Player</span>
            </button>
            <button 
              onClick={() => setIsResetConfirmOpen(true)}
              className="bg-gray-800 hover:bg-red-900/30 text-gray-400 hover:text-red-400 px-3 py-2 rounded-lg border border-gray-700 transition-colors"
              title="Reset Game"
            >
              <RotateCcw size={18} />
            </button>
            <button 
              onClick={() => setIsAiOpen(!isAiOpen)}
              className={`ml-2 px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-all ${isAiOpen ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30'}`}
            >
              <Bot size={18} />
              <span className="hidden sm:inline">AI Banker</span>
            </button>
          </div>
        </header>

        {/* Navigation Tabs (Mobile Only usually, but good for layout) */}
        <div className="md:hidden flex border-b border-gray-800 bg-gray-900/50">
          <button 
            onClick={() => setActiveTab('players')}
            className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === 'players' ? 'text-white border-b-2 border-monopoly-green' : 'text-gray-500'}`}
          >
            <Users size={16} /> Players
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-3 text-sm font-medium flex justify-center items-center gap-2 ${activeTab === 'history' ? 'text-white border-b-2 border-monopoly-green' : 'text-gray-500'}`}
          >
            <History size={16} /> History
          </button>
        </div>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 max-w-7xl mx-auto w-full">
          
          <div className="flex flex-col lg:flex-row gap-6">
            
            {/* LEFT COLUMN: Players Grid */}
            <div className={`flex-1 ${activeTab === 'players' ? 'block' : 'hidden md:block'}`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {players.map(player => (
                  <PlayerCard 
                    key={player.id}
                    player={player}
                    onTransfer={openTransferModal}
                    onPassGo={handlePassGo}
                    onEdit={handleEditPlayerClick}
                  />
                ))}
                
                {/* Add Player Card (Empty State styled) */}
                <button 
                   onClick={handleAddPlayer}
                   className="border-2 border-dashed border-gray-700 rounded-xl p-4 flex flex-col items-center justify-center text-gray-500 hover:text-white hover:border-gray-500 hover:bg-gray-800/30 transition-all min-h-[160px]"
                >
                  <Plus size={32} className="mb-2" />
                  <span className="font-medium">Add New Player</span>
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN: Recent History (Desktop) */}
            <div className={`lg:w-80 shrink-0 ${activeTab === 'history' ? 'block' : 'hidden lg:block'}`}>
              <div className="bg-monopoly-card rounded-xl border border-gray-800 shadow-lg p-4 h-full max-h-[calc(100vh-8rem)] overflow-y-auto sticky top-4">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <History size={18} className="text-gray-400" />
                  Transactions
                </h2>
                <HistoryLog transactions={transactions} players={players} />
              </div>
            </div>
          </div>
        </main>

        {/* FAB for Mobile Transaction */}
        <button 
          onClick={() => { setSelectedPayerId(undefined); setIsTxModalOpen(true); }}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-monopoly-green text-black rounded-full shadow-xl flex items-center justify-center z-20 hover:scale-105 transition-transform"
        >
          <Plus size={32} />
        </button>

      </div>

      {/* Modals & Overlays */}
      <TransactionModal 
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        players={players}
        initialPayerId={selectedPayerId}
        onSubmit={executeTransaction}
      />

      <EditPlayerModal 
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        player={editingPlayer}
        onSave={handleSavePlayer}
        onDelete={handleDeletePlayer}
      />

      <AIBanker 
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        players={players}
        transactions={transactions}
      />

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-monopoly-card w-full max-w-sm rounded-2xl border border-red-500/30 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={32} className="text-red-500" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Reset Game?</h2>
              <p className="text-gray-400 text-sm mb-6">
                This will reset all player balances to ${INITIAL_BALANCE} and clear transaction history. This action cannot be undone.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setIsResetConfirmOpen(false)}
                  className="bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmReset}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-colors"
                >
                  Yes, Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default App;