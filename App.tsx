
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import NoteEditor from './components/NoteEditor';
import QuizGenerator from './components/QuizGenerator';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import AudioRecorder from './components/AudioRecorder';
import UploadFiles from './components/UploadFiles';
import { Note, AppView, UploadedFile } from './types';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>(() => {
    try {
      const savedNotes = localStorage.getItem('smaRta-notes');
      return savedNotes ? JSON.parse(savedNotes) : [];
    } catch (error) {
      console.error("Could not load notes from localStorage", error);
      return [];
    }
  });

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [view, setView] = useState<AppView>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem('smaRta-notes', JSON.stringify(notes));
    } catch (error) {
      console.error("Could not save notes to localStorage", error);
    }
  }, [notes]);
  
  useEffect(() => {
    // If notes are loaded, set the first note as active if none is selected
    if (view === 'editor' && !activeNoteId && notes.length > 0) {
      setActiveNoteId(notes[0].id);
    }
  }, [notes, activeNoteId, view]);

  const handleNewNote = useCallback(() => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Untitled Note',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachments: [],
    };
    const newNotes = [newNote, ...notes];
    setNotes(newNotes);
    setActiveNoteId(newNote.id);
    setView('editor');
  }, [notes]);

  const handleSaveNote = useCallback((updatedNote: Note) => {
    setNotes(prevNotes => 
      prevNotes.map(note => note.id === updatedNote.id ? updatedNote : note)
    );
  }, []);

  const handleDeleteNote = useCallback((noteId: string) => {
    setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
    if (activeNoteId === noteId) {
      setActiveNoteId(notes.length > 1 ? notes.filter(n => n.id !== noteId)[0].id : null);
    }
  }, [activeNoteId, notes]);
  
  const handleCreateNoteFromFile = useCallback((file: UploadedFile) => {
      // Helper to decode text content
      const decodeContent = (dataUrl: string) => {
          try {
              const base64 = dataUrl.split(',')[1];
              if (!base64) return '';
              const binaryStr = atob(base64);
              const bytes = new Uint8Array(binaryStr.length);
              for (let i=0; i<binaryStr.length; i++) {
                  bytes[i] = binaryStr.charCodeAt(i);
              }
              return new TextDecoder().decode(bytes);
          } catch (e) {
              console.error("Error decoding file content", e);
              return '';
          }
      };

      const isTextFile = file.type.startsWith('text/') || 
                         file.name.match(/\.(txt|md|json|js|ts|jsx|tsx|html|css|csv|xml)$/i);
      
      const content = isTextFile ? decodeContent(file.url) : '';

      const newNote: Note = {
          id: Date.now().toString(),
          title: file.name,
          content: content,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          attachments: [{
              id: Date.now().toString() + '-att',
              name: file.name,
              type: file.type,
              url: file.url
          }]
      };

      setNotes(prev => [newNote, ...prev]);
      setActiveNoteId(newNote.id);
      setView('editor');
  }, []);

  const activeNote = notes.find(note => note.id === activeNoteId) || null;

  const renderContent = () => {
    switch(view) {
        case 'dashboard':
            return <Dashboard notes={notes} onNewNote={handleNewNote} onSetView={setView}/>;
        case 'editor':
            return (
                <NoteEditor 
                    activeNote={activeNote}
                    onSaveNote={handleSaveNote}
                    onDeleteNote={handleDeleteNote}
                />
            );
        case 'quiz':
            return <QuizGenerator onNewNote={handleNewNote} onSetView={setView} />;
        case 'chat':
            return <Chat onNewNote={handleNewNote} onSetView={setView} />;
        case 'audioRecorder':
            return <AudioRecorder onNewNote={handleNewNote} onSetView={setView} />;
        case 'upload':
            return <UploadFiles onNewNote={handleNewNote} onSetView={setView} onOpenInEditor={handleCreateNoteFromFile} />;
        default:
            return null;
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row antialiased font-sans">
       <div className={`fixed md:relative z-20 h-full transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
         <Sidebar
          notes={notes}
          onSelectNote={(id) => {
            setActiveNoteId(id);
            setView('editor');
            if (window.innerWidth < 768) setIsSidebarOpen(false);
          }}
          onNewNote={handleNewNote}
          currentView={view}
          onSetView={(v) => setView(v)}
          activeNoteId={activeNoteId}
        />
       </div>

      <main className="flex-1 flex flex-col min-w-0 bg-[#0B1120]">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
          className="md:hidden fixed top-4 left-4 z-30 p-2 bg-slate-800/50 rounded-full text-white"
          aria-label="Toggle sidebar"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
        
        {renderContent()}

      </main>
    </div>
  );
};

export default App;
