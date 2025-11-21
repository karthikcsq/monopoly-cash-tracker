import React from 'react';
import { Player } from '../types';
import { DollarSign, ArrowUpRight, Play, Pencil } from 'lucide-react';

interface PlayerCardProps {
  player: Player;
  onTransfer: (fromId: string) => void;
  onEdit: (player: Player) => void;
  onPassGo: (id: string) => void;
}

export const PlayerCard: React.FC<PlayerCardProps> = ({ player, onTransfer, onEdit, onPassGo }) => {
  return (
    <div className="bg-monopoly-card rounded-xl p-4 shadow-lg border border-gray-800 relative overflow-hidden group hover:border-gray-600 transition-all">
      <div className={`absolute top-0 left-0 w-2 h-full ${player.color}`} />
      
      <div className="pl-4 flex justify-between items-start mb-4">
        <div className="pr-8">
          <h3 className="text-xl font-bold text-white truncate">{player.name}</h3>
          <p className="text-gray-400 text-xs uppercase tracking-wider mt-1">Player</p>
        </div>
        <div className="text-right">
          <div className="flex items-center justify-end text-2xl font-bold text-monopoly-green">
            <DollarSign size={20} strokeWidth={3} />
            <span>{player.balance}</span>
          </div>
        </div>
      </div>

      <div className="pl-4 grid grid-cols-2 gap-2">
        <button 
          onClick={() => onTransfer(player.id)}
          className="flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-600 text-white py-2 px-3 rounded-lg text-sm transition-colors"
        >
          <ArrowUpRight size={16} className="text-red-400" />
          Pay
        </button>
        
        <button 
          onClick={() => onPassGo(player.id)}
          className="flex items-center justify-center gap-2 bg-monopoly-green/20 hover:bg-monopoly-green/30 text-monopoly-green py-2 px-3 rounded-lg text-sm transition-colors border border-monopoly-green/30"
        >
          <Play size={16} />
          Go (+200)
        </button>
      </div>
      
      {/* Edit Button - Always visible now for better UX */}
      <button 
        onClick={() => onEdit(player)}
        className="absolute top-2 right-2 p-2 text-gray-600 hover:text-white transition-colors rounded-full hover:bg-gray-800"
        title="Edit Player Name"
      >
        <Pencil size={14} />
      </button>
    </div>
  );
};