
import React, { useState, useRef, useEffect } from 'react';
import { AppView, Recording } from '../types';

// Icons
import BrainIcon from './icons/BrainIcon';
import PlusIcon from './icons/PlusIcon';
import SearchIcon from './icons/SearchIcon';
import SunIcon from './icons/SunIcon';
import BellIcon from './icons/BellIcon';
import SettingsIcon from './icons/SettingsIcon';
import UserIcon from './icons/UserIcon';
import AudioRecorderIcon from './icons/AudioRecorderIcon';
import RecorderMicIcon from './icons/RecorderMicIcon';

interface AudioRecorderProps {
  onNewNote: () => void;
  onSetView: (view: AppView) => void;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onNewNote, onSetView }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [timer, setTimer] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  
  // Load recordings from localStorage
  useEffect(() => {
    try {
      const savedRecordings = localStorage.getItem('smaRta-recordings');
      if (savedRecordings) {
        setRecordings(JSON.parse(savedRecordings));
      }
    } catch (error) {
      console.error("Could not load recordings from localStorage", error);
    }
  }, []);

  // Save recordings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('smaRta-recordings', JSON.stringify(recordings));
    } catch (error) {
      console.error("Could not save recordings to localStorage", error);
    }
  }, [recordings]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const newRecording: Recording = {
          id: Date.now().toString(),
          title: `Recording ${new Date().toLocaleString()}`,
          audioURL: audioUrl,
          duration: timer,
          createdAt: new Date().toISOString(),
        };
        setRecordings(prev => [newRecording, ...prev]);
        audioChunksRef.current = [];
        stream.getTracks().forEach(track => track.stop()); // Stop microphone access
      };

      mediaRecorder.start();
      setIsRecording(true);
      timerIntervalRef.current = window.setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error starting recording:", err);
      alert("Microphone access was denied. Please allow microphone access in your browser settings.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      setTimer(0);
    }
  };
  
  const deleteRecording = (id: string) => {
      setRecordings(prev => prev.filter(rec => rec.id !== id));
  }

  const filteredRecordings = recordings.filter(rec => 
      rec.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto relative bg-[#0B1120]">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center">
            <AudioRecorderIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Audio Recorder</h1>
            <p className="text-slate-400">Record and transcribe with AI</p>
          </div>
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
          <button className="text-slate-400 hover:text-white relative"><BellIcon /></button>
          <button className="text-slate-400 hover:text-white"><SettingsIcon /></button>
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center ring-2 ring-green-400">
            <UserIcon className="w-8 h-8 text-white" />
          </div>
        </div>
      </header>

      <div className="flex items-center gap-2 mb-8">
        <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
        <p className="text-sm font-semibold text-green-300">AI Services Online</p>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <div className="relative bg-gradient-to-br from-[#2E245D] via-[#192237] to-[#2A3A56] p-8 rounded-2xl mb-8 flex flex-col items-center justify-center text-center shadow-lg min-h-[250px]">
           <div className="w-20 h-20 bg-slate-900/50 rounded-full flex items-center justify-center mb-4">
              <RecorderMicIcon className="text-purple-400"/>
           </div>
           <h2 className="text-2xl font-bold text-white">Audio Recorder</h2>
           <p className="text-slate-400 mb-6">Minimal. Beautiful. Fast.</p>
           <button 
             onClick={isRecording ? stopRecording : startRecording}
             className={`px-8 py-3 rounded-full font-semibold text-white transition-all duration-300 ${isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-purple-600 hover:bg-purple-700'}`}
           >
             {isRecording ? `Stop Recording (${formatTime(timer)})` : 'Start Recording'}
           </button>
        </div>

        {/* Recordings List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <button className="px-4 py-2 text-sm font-semibold text-white bg-pink-500 rounded-lg">Recordings</button>
              <button className="px-4 py-2 text-sm font-semibold text-slate-400">Transcriptions</button>
            </div>
            <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search by title or tag..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-[#192237] border border-slate-700 rounded-lg pl-10 pr-4 py-2 w-64 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                />
            </div>
          </div>
          
          <div className="space-y-3">
             {filteredRecordings.length > 0 ? filteredRecordings.map(rec => (
                 <div key={rec.id} className="bg-[#192237] p-4 rounded-lg flex items-center justify-between">
                     <div>
                        <p className="font-semibold text-white">{rec.title}</p>
                        <p className="text-xs text-slate-400">
                           {new Date(rec.createdAt).toLocaleDateString()} &bull; {formatTime(rec.duration)}
                        </p>
                     </div>
                     <div className="flex items-center gap-4">
                        <audio src={rec.audioURL} controls className="h-8"></audio>
                        <button onClick={() => deleteRecording(rec.id)} className="text-red-400 hover:text-red-300 font-bold">&times;</button>
                     </div>
                 </div>
             )) : (
                <div className="text-center py-10">
                    <p className="text-slate-400">No recordings found. Click "Start Recording" to begin.</p>
                </div>
             )}
          </div>
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-4">
        <button onClick={() => onSetView('quiz')} className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-600 transition-transform hover:scale-110">
          <BrainIcon className="w-8 h-8" />
        </button>
        <button onClick={onNewNote} className="w-16 h-16 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center text-white shadow-lg hover:from-pink-600 hover:to-violet-600 transition-transform hover:scale-110">
          <PlusIcon />
        </button>
      </div>
    </div>
  );
};

export default AudioRecorder;
