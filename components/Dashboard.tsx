
import React from 'react';
import { Note, AppView } from '../types';
import StatCard from './StatCard';
import SearchIcon from './icons/SearchIcon';
import SunIcon from './icons/SunIcon';
import BellIcon from './icons/BellIcon';
import SettingsIcon from './icons/SettingsIcon';
import UserIcon from './icons/UserIcon';
import BrainIcon from './icons/BrainIcon';
import PlusIcon from './icons/PlusIcon';
import TotalNotesIcon from './icons/TotalNotesIcon';
import AudioNotesIcon from './icons/AudioNotesIcon';
import VideoNotesIcon from './icons/VideoNotesIcon';
import StarredIcon from './icons/StarredIcon';


interface DashboardProps {
  notes: Note[];
  onNewNote: () => void;
  onSetView: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ notes, onNewNote, onSetView }) => {
  const totalNotes = notes.length;
  // Placeholder data for other stats
  const audioNotes = 0;
  const videoNotes = 0;
  const starred = 0;

  return (
    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto relative">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">AI-powered overview of your notes</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search everything... (Ctrl+K)"
              className="bg-[#192237] border border-slate-700 rounded-lg pl-10 pr-4 py-2 w-64 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
          <button className="text-slate-400 hover:text-white"><SunIcon /></button>
          <button className="text-slate-400 hover:text-white relative">
            <BellIcon />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button className="text-slate-400 hover:text-white"><SettingsIcon /></button>
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center ring-2 ring-green-400">
            <UserIcon className="w-8 h-8 text-white"/>
          </div>
        </div>
      </header>

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#2E245D] to-[#2A3A56] p-8 rounded-2xl mb-8 flex items-center justify-between shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
            <p className="text-sm font-semibold text-green-300">AI Services Online</p>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">Welcome back! 👋</h2>
          <p className="text-slate-300 max-w-lg">Your AI-powered note-taking dashboard is ready. Create, organize, and interact with your notes using advanced AI capabilities.</p>
        </div>
        <div className="hidden lg:block bg-gradient-to-br from-pink-500 to-violet-600 p-6 rounded-2xl shadow-2xl">
           <BrainIcon className="w-20 h-20 text-white" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={<TotalNotesIcon />} title="Total Notes" value={String(totalNotes)} change="+12%" color="bg-pink-500/80" changeColor="text-green-400" />
        <StatCard icon={<AudioNotesIcon />} title="Audio Notes" value={String(audioNotes)} change="+8%" color="bg-blue-500/80" changeColor="text-green-400" />
        <StatCard icon={<VideoNotesIcon />} title="Video Notes" value={String(videoNotes)} change="+15%" color="bg-green-500/80" changeColor="text-green-400" />
        <StatCard icon={<StarredIcon />} title="Starred" value={String(starred)} change="+5%" color="bg-orange-500/80" changeColor="text-green-400" />
      </div>

       {/* Quick Actions */}
      <div className="bg-[#192237] p-6 rounded-2xl">
          <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
          <p className="text-slate-400">Start creating with AI power.</p>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-4">
          <button onClick={() => onSetView('quiz')} className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-600 transition-transform hover:scale-110">
              <BrainIcon className="w-8 h-8"/>
          </button>
           <button onClick={onNewNote} className="w-16 h-16 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center text-white shadow-lg hover:from-pink-600 hover:to-violet-600 transition-transform hover:scale-110">
               <PlusIcon />
           </button>
      </div>
    </div>
  );
};

export default Dashboard;
