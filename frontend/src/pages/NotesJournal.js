import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, X, BookOpen } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { getNotes, createNote, updateNote, deleteNote } from '../api';
import AppLayout from '../components/AppLayout';

function NoteModal({ note, onSave, onClose }) {
  const [content, setContent] = useState(note?.content || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try { await onSave(content); onClose(); }
    catch { toast.error('Failed to save note'); setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-xl font-bold">{note ? 'Edit Note' : 'New Note'}</h3>
          <button onClick={onClose}><X size={20} className="text-sand-400" /></button>
        </div>
        <textarea
          autoFocus
          value={content}
          onChange={e => setContent(e.target.value)}
          rows={6}
          placeholder="Write your thoughts, tips, or memories..."
          className="input-field resize-none mb-4"
        />
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving || !content.trim()} className="btn-primary flex-1">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" /> : 'Save Note'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NotesJournal() {
  const { id } = useParams();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'new' | note object

  useEffect(() => {
    getNotes(id).then(r => { setNotes(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleSave = async (content) => {
    if (modal === 'new') {
      const res = await createNote(id, { content });
      setNotes(prev => [res.data, ...prev]);
      toast.success('Note saved!');
    } else {
      const res = await updateNote(modal.id, { content });
      setNotes(prev => prev.map(n => n.id === modal.id ? res.data : n));
      toast.success('Note updated!');
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Delete this note?')) return;
    setNotes(prev => prev.filter(n => n.id !== noteId));
    try { await deleteNote(noteId); toast.success('Note deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="page-title">Trip Journal</h1>
            <p className="font-body text-sand-500 mt-1">{notes.length} {notes.length === 1 ? 'note' : 'notes'}</p>
          </div>
          <button onClick={() => setModal('new')} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> New Note
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-terracotta-200 border-t-terracotta-500 rounded-full animate-spin" />
          </div>
        ) : notes.length === 0 ? (
          <div className="card p-12 text-center">
            <BookOpen size={32} className="text-sand-300 mx-auto mb-3" />
            <p className="font-display text-xl font-semibold text-charcoal mb-2">Your journal is empty</p>
            <p className="font-body text-sand-500 mb-5">Capture memories, tips, and thoughts about your trip.</p>
            <button onClick={() => setModal('new')} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Write First Note
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {notes.map(note => (
              <div key={note.id} className="card p-5 animate-fade-in">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    {note.city_name && (
                      <span className="badge-terracotta mb-1 inline-flex">{note.city_name}</span>
                    )}
                    <p className="text-xs text-sand-400 font-body mt-0.5">
                      {format(parseISO(note.created_at), 'MMM d, yyyy · h:mm a')}
                      {note.updated_at !== note.created_at && ' · edited'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => setModal(note)} className="p-1.5 text-sand-300 hover:text-terracotta-500 transition-colors rounded-lg hover:bg-terracotta-50">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => handleDelete(note.id)} className="p-1.5 text-sand-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
                <p className="font-body text-charcoal text-sm leading-relaxed whitespace-pre-wrap">{note.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <NoteModal
          note={modal === 'new' ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </AppLayout>
  );
}
