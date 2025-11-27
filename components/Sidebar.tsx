
import React from 'react';
import { Note, AppView } from '../types';
import BrandIcon from './icons/BrandIcon';
import DashboardIcon from './icons/DashboardIcon';
import AllNotesIcon from './icons/AllNotesIcon';
import ChatIcon from './icons/ChatIcon';
import QuizIcon from './icons/QuizIcon';
import YoutubeSummarizerIcon from './icons/YoutubeSummarizerIcon';
import AudioRecorderIcon from './icons/AudioRecorderIcon';
import UploadIcon from './icons/UploadIcon';
import UserAccountIcon from './icons/UserAccountIcon';

interface SidebarProps {
  notes: Note[];
  onSelectNote: (id: string) => void;
  onNewNote: () => void;
  currentView: AppView;
  onSetView: (view: AppView) => void;
  activeNoteId: string | null;
}

const NavItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <li>
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors duration-200 relative ${
        isActive
          ? 'bg-[#2E245D] text-white'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {isActive && (
        <div className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-pink-500 rounded-l-full"></div>
      )}
    </button>
  </li>
);


const Sidebar: React.FC<SidebarProps> = ({ notes, onSelectNote, onNewNote, currentView, onSetView, activeNoteId }) => {
  const handleSelectAllNotes = () => {
      onSetView('editor');
      if (notes.length > 0 && !activeNoteId) {
          onSelectNote(notes[0].id)
      }
  }

  return (
    <nav className="w-full md:w-72 bg-[#192237] flex flex-col p-4 border-r border-slate-800/50 h-full shadow-2xl z-10">
      <div className="flex items-center gap-3 mb-8 px-2 flex-shrink-0">
        <BrandIcon className="w-8 h-8" />
        <div>
          <h1 className="text-xl font-bold text-white">SmaRta</h1>
          <p className="text-xs text-slate-400">AI Notes Dashboard</p>
        </div>
      </div>

      <button
        onClick={onNewNote}
        className="w-full bg-gradient-to-r from-pink-500 to-violet-500 text-white font-semibold py-3 px-4 rounded-lg mb-8 shadow-lg shadow-pink-500/20 hover:opacity-90 transition-opacity duration-200 flex items-center justify-center gap-2 flex-shrink-0 transform active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
        </svg>
        Create New Note
      </button>
      
      <ul className="space-y-1 flex-shrink-0 mb-6">
          <NavItem icon={<DashboardIcon/>} label="Dashboard" isActive={currentView === 'dashboard'} onClick={() => onSetView('dashboard')} />
          <NavItem icon={<ChatIcon/>} label="AI Chat" isActive={currentView === 'chat'} onClick={() => onSetView('chat')} />
          <NavItem icon={<QuizIcon/>} label="AI Quiz" isActive={currentView === 'quiz'} onClick={() => onSetView('quiz')} />
          <NavItem icon={<YoutubeSummarizerIcon/>} label="YouTube Summarizer" isActive={false} onClick={() => {}} />
          <NavItem icon={<AudioRecorderIcon/>} label="Audio Recorder" isActive={currentView === 'audioRecorder'} onClick={() => onSetView('audioRecorder')} />
          <NavItem icon={<UploadIcon/>} label="Upload Files" isActive={currentView === 'upload'} onClick={() => onSetView('upload')} />
      </ul>

      {/* Notes List Section */}
      <div className="flex-1 overflow-y-auto -mx-2 px-2 custom-scrollbar">
          <h3 className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span>Saved Notes</span>
            <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full text-[10px]">{notes.length}</span>
          </h3>
          <ul className="space-y-1">
             {notes.length === 0 ? (
                 <li className="px-4 text-sm text-slate-600 italic">No notes created yet.</li>
             ) : (
                 notes.map(note => (
                     <li key={note.id}>
                         <button
                            onClick={() => { onSelectNote(note.id); onSetView('editor'); }}
                            className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-all duration-200 group flex items-center justify-between border border-transparent ${
                                activeNoteId === note.id && currentView === 'editor'
                                ? 'bg-gradient-to-r from-pink-500/20 to-violet-500/20 text-white border-pink-500/30 shadow-sm'
                                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                            }`}
                         >
                            <span className="truncate font-medium">{note.title || 'Untitled Note'}</span>
                            {activeNoteId === note.id && currentView === 'editor' && (
                                <span className="w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.8)]"></span>
                            )}
                         </button>
                     </li>
                 ))
             )}
          </ul>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-700/50 flex-shrink-0">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors">
            <UserAccountIcon className="w-10 h-10 text-slate-300" />
            <div>
              <p className="font-semibold text-white">User Account</p>
              <p className="text-xs text-slate-400">Premium Plan</p>
            </div>
          </div>
      </div>
    </nav>
  );
};

export default Sidebar;
