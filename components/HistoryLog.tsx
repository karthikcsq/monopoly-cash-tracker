import React from 'react';
import { Transaction, Player, TransactionType } from '../types';
import { DollarSign, ArrowRight, Banknote } from 'lucide-react';

interface HistoryLogProps {
  transactions: Transaction[];
  players: Player[];
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ transactions, players }) => {
  const getPlayerName = (id?: string) => players.find(p => p.id === id)?.name || 'Unknown';
  const getPlayerColor = (id?: string) => players.find(p => p.id === id)?.color || 'bg-gray-500';

  if (transactions.length === 0) {
    return (
      <div className="text-center text-gray-500 py-10">
        <Banknote size={48} className="mx-auto mb-2 opacity-20" />
        <p>No transactions yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map(t => {
        const isTransfer = t.type === TransactionType.TRANSFER;
        const isPassGo = t.type === TransactionType.PASS_GO;
        const isBankPay = t.type === TransactionType.BANK_PAY;
        const isBankReceive = t.type === TransactionType.BANK_RECEIVE;

        return (
          <div key={t.id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 flex items-center justify-between text-sm">
            <div className="flex items-center gap-3 overflow-hidden">
              {/* Icon / Time */}
              <div className="flex flex-col items-center justify-center min-w-[40px]">
                <span className="text-[10px] text-gray-500 font-mono">
                  {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              <div className="flex flex-col">
                {/* Description */}
                <div className="flex items-center gap-2">
                  {isPassGo && <span className="text-monopoly-green font-bold">Pass Go</span>}
                  {!isPassGo && <span className="text-white font-medium">{t.description || 'Transaction'}</span>}
                </div>

                {/* Details */}
                <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                  {isTransfer && (
                    <>
                      <span className="text-gray-300">{getPlayerName(t.fromId)}</span>
                      <ArrowRight size={12} />
                      <span className="text-gray-300">{getPlayerName(t.toId)}</span>
                    </>
                  )}
                  {isBankPay && (
                    <>
                      <span className="text-gray-300">{getPlayerName(t.fromId)}</span>
                      <ArrowRight size={12} />
                      <span>Bank</span>
                    </>
                  )}
                  {isBankReceive && (
                    <>
                      <span>Bank</span>
                      <ArrowRight size={12} />
                      <span className="text-gray-300">{getPlayerName(t.toId)}</span>
                    </>
                  )}
                  {isPassGo && (
                     <span className="text-gray-300">{getPlayerName(t.toId)}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Amount */}
            <div className={`font-bold text-lg flex items-center ${isBankPay ? 'text-red-400' : 'text-monopoly-green'}`}>
               {isBankPay && '-'}
               {!isBankPay && '+'}
               <DollarSign size={14} strokeWidth={3} />
               {t.amount}
            </div>
          </div>
        );
      })}
    </div>
  );
};