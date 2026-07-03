import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { BookOpen, Send, X } from 'lucide-react';
import api from '../services/api.js';
import { addHistoryEntry } from '../store/petSlice.js';
import { setActiveModal, addNotification } from '../store/uiSlice.js';

export const JournalView = () => {
  const dispatch = useDispatch();
  const { pet } = useSelector((state) => state.pet);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmitJournal = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    if (!pet) return;

    setLoading(true);
    try {
      const res = await api.post(`/pets/${pet.petId}/journal`, { notes: noteText.trim() });
      if (res.success) {
        dispatch(addHistoryEntry(res.entry));
        dispatch(addNotification({ message: 'Journal entry saved to pet log!', type: 'success' }));
        setNoteText('');
      }
    } catch (err) {
      dispatch(addNotification({ message: err.message, type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg glass-panel-glow p-6 rounded-3xl mx-auto my-4 space-y-4">
      <div className="flex justify-between items-center border-b border-indigo-500/30 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-cyan-400" />
          <h3 className="text-sm font-pixel text-slate-100">{pet?.petName}'s Pet Diary & Journal</h3>
        </div>
        <button onClick={() => dispatch(setActiveModal(null))} className="text-slate-400 hover:text-slate-200">
          <X size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmitJournal} className="space-y-3">
        <textarea
          rows={4}
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder={`Write a diary entry for ${pet?.petName}... (e.g. Learned a new trick today!)`}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-400 font-sans"
        />
        <button
          type="submit"
          disabled={loading || !noteText.trim()}
          className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-pixel text-xs rounded-xl flex items-center justify-center gap-2 shadow-md disabled:opacity-40"
        >
          <Send size={14} />
          <span>{loading ? 'Saving...' : 'Add Journal Entry'}</span>
        </button>
      </form>
    </div>
  );
};
