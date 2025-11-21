import React, { useState, useEffect } from 'react';
import { Player } from '../types';
import { X, Trash2, Save } from 'lucide-react';

interface EditPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  player?: Player;
  onSave: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export const EditPlayerModal: React.FC<EditPlayerModalProps> = ({
  isOpen,
  onClose,
  player,
  onSave,
  onDelete
}) => {
  const [name, setName] = useState('');

  useEffect(() => {
    if (player) {
      setName(player.name);
    }
  }, [player]);

  if (!isOpen || !player) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(player.id, name.trim());
      onClose();
    }
  };

  const handleDelete = () => {
    onDelete(player.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-monopoly-card w-full max-w-sm rounded-2xl border border-gray-700 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-4 border-b border-gray-700 flex justify-between items-center bg-gray-800/50">
          <h2 className="text-lg font-bold text-white">Edit Player</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Player Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 bg-gray-800 rounded-lg border border-gray-600 text-white focus:border-blue-500 focus:outline-none"
              autoFocus
              placeholder="Enter name"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleDelete}
              className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              Delete
            </button>
            <button
              type="submit"
              className="flex-[2] bg-monopoly-green hover:bg-green-600 text-black font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Save size={16} />
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};