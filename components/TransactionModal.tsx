import React, { useState, useEffect } from 'react';
import { Player, TransactionType } from '../types';
import { PREDEFINED_REASONS } from '../constants';
import { X, ArrowRight, DollarSign } from 'lucide-react';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  initialPayerId?: string; // If opened from a specific player
  onSubmit: (type: TransactionType, amount: number, fromId?: string, toId?: string, description?: string) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  players,
  initialPayerId,
  onSubmit
}) => {
  const [mode, setMode] = useState<'P2P' | 'BANK_PAY' | 'BANK_RECEIVE'>('P2P');
  const [amount, setAmount] = useState<string>('');
  const [fromId, setFromId] = useState<string>(initialPayerId || (players[0]?.id || ''));
  const [toId, setToId] = useState<string>(players.find(p => p.id !== (initialPayerId || players[0]?.id))?.id || '');
  const [description, setDescription] = useState<string>('Rent');

  // Update fromId if initialPayerId changes
  useEffect(() => {
    if (initialPayerId) {
      setFromId(initialPayerId);
      // Default recipient to first person who isn't the payer
      const recipient = players.find(p => p.id !== initialPayerId);
      if (recipient) setToId(recipient.id);
    }
  }, [initialPayerId, players]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(amount);
    if (isNaN(val) || val <= 0) return;

    if (mode === 'P2P') {
      if (fromId === toId) return; // Cannot pay self
      onSubmit(TransactionType.TRANSFER, val, fromId, toId, description);
    } else if (mode === 'BANK_PAY') {
      onSubmit(TransactionType.BANK_PAY, val, fromId, undefined, description);
    } else if (mode === 'BANK_RECEIVE') {
      onSubmit(TransactionType.BANK_RECEIVE, val, undefined, toId, description);
    }
    
    // Reset and close
    setAmount('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-monopoly-card w-full max-w-md rounded-2xl border border-gray-700 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800/50">
          <h2 className="text-lg font-bold text-white">New Transaction</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {/* Type Selector */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-gray-900">
          <button 
            onClick={() => setMode('P2P')}
            className={`py-2 text-sm font-medium rounded-md transition-colors ${mode === 'P2P' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            Player Transfer
          </button>
          <button 
            onClick={() => { setMode('BANK_PAY'); setFromId(initialPayerId || players[0]?.id); }}
            className={`py-2 text-sm font-medium rounded-md transition-colors ${mode === 'BANK_PAY' ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            Pay Bank
          </button>
          <button 
            onClick={() => { setMode('BANK_RECEIVE'); setToId(initialPayerId || players[0]?.id); }}
            className={`py-2 text-sm font-medium rounded-md transition-colors ${mode === 'BANK_RECEIVE' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}
          >
            Get from Bank
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* From/To Logic */}
          <div className="flex items-center justify-between gap-4">
            {/* SOURCE */}
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">From</label>
              {mode === 'BANK_RECEIVE' ? (
                <div className="w-full p-3 bg-gray-800 rounded-lg border border-gray-600 text-gray-300 font-bold text-center">
                  BANK
                </div>
              ) : (
                <select 
                  value={fromId} 
                  onChange={(e) => setFromId(e.target.value)}
                  className="w-full p-3 bg-gray-800 rounded-lg border border-gray-600 text-white focus:border-blue-500 focus:outline-none"
                >
                  {players.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              )}
            </div>

            <ArrowRight className="text-gray-500 mt-5" />

            {/* DESTINATION */}
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">To</label>
              {mode === 'BANK_PAY' ? (
                <div className="w-full p-3 bg-gray-800 rounded-lg border border-gray-600 text-gray-300 font-bold text-center">
                  BANK
                </div>
              ) : (
                <select 
                  value={toId} 
                  onChange={(e) => setToId(e.target.value)}
                  className="w-full p-3 bg-gray-800 rounded-lg border border-gray-600 text-white focus:border-blue-500 focus:outline-none"
                >
                  {players.map(p => (
                    <option key={p.id} value={p.id} disabled={mode === 'P2P' && p.id === fromId}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign size={20} className="text-gray-400" />
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full pl-10 p-4 bg-gray-800 rounded-xl border border-gray-600 text-2xl font-bold text-white focus:border-monopoly-green focus:ring-1 focus:ring-monopoly-green focus:outline-none"
                autoFocus
              />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Reason</label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              {PREDEFINED_REASONS.slice(0, 6).map(reason => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setDescription(reason)}
                  className={`text-xs py-1 px-2 rounded border ${description === reason ? 'bg-white text-black border-white' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 bg-gray-800 rounded-lg border border-gray-600 text-sm text-white focus:border-blue-500 focus:outline-none"
              placeholder="Custom description..."
            />
          </div>

          <button
            type="submit"
            className="w-full bg-monopoly-green hover:bg-green-600 text-black font-bold py-4 rounded-xl text-lg transition-transform active:scale-95"
          >
            Complete Transaction
          </button>

        </form>
      </div>
    </div>
  );
};