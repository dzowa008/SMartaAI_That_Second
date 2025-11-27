
import React, { useState, useEffect, useRef } from 'react';
import { Note, Attachment } from '../types';
import { assistWriting } from '../services/geminiService';
import VoiceControl from './VoiceControl';
import FileDocIcon from './icons/FileDocIcon';
import UploadIcon from './icons/UploadIcon';

interface NoteEditorProps {
  activeNote: Note | null;
  onSaveNote: (note: Note) => void;
  onDeleteNote: (noteId: string) => void;
}

const NoteEditor: React.FC<NoteEditorProps> = ({ activeNote, onSaveNote, onDeleteNote }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isAiWriting, setIsAiWriting] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title);
      setContent(activeNote.content);
      setAttachments(activeNote.attachments);
    } else {
      setTitle('');
      setContent('');
      setAttachments([]);
    }
  }, [activeNote]);

  const handleSave = () => {
    if (activeNote) {
      onSaveNote({
        ...activeNote,
        title,
        content,
        attachments,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const handleExport = () => {
    const blob = new Blob([`# ${title}\n\n${content}`], { type: 'text/markdown;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${title.replace(/ /g, '_') || 'note'}.md`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  
  const handleAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newAttachment: Attachment = {
            id: Date.now().toString(),
            name: file.name,
            type: file.type,
            url: event.target.result as string,
          };
          setAttachments(prev => [...prev, newAttachment]);
        }
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleRemoveAttachment = (id: string) => {
    setAttachments(prev => prev.filter(att => att.id !== id));
  };

  const handleAiAssist = async () => {
    setIsAiWriting(true);
    try {
      const stream = await assistWriting(content);
      for await (const chunk of stream) {
        setContent(prev => prev + chunk.text);
      }
    } catch (error) {
      console.error("AI writing assistance failed:", error);
    } finally {
      setIsAiWriting(false);
    }
  };
  
  const handleTranscriptionUpdate = (text: string) => {
    setContent(prev => prev + text);
  }

  // Attractive Empty State
  if (!activeNote) {
    return (
      <div className="flex-1 h-full relative overflow-hidden bg-[#0B1120] flex flex-col items-center justify-center text-center p-6">
        {/* Ambient background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/10 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="relative z-10 max-w-md w-full">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-[#192237] to-[#111827] border border-slate-700/50 rounded-3xl shadow-2xl flex items-center justify-center mb-8 rotate-6 hover:rotate-0 transition-all duration-500 group shadow-violet-900/20">
                <FileDocIcon className="w-10 h-10 text-pink-500 group-hover:scale-110 transition-transform duration-300" />
            </div>
            
            <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-4 tracking-tight">
                SmaRta Notes
            </h2>
            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Select a note from the sidebar to view its content, or create a new one to start capturing your ideas with AI power.
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#0B1120] h-full relative overflow-hidden">
       {/* Background decoration for editor */}
       <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-violet-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="flex flex-col flex-1 relative z-10 overflow-hidden">
        {/* Header Section */}
        <div className="px-8 pt-10 pb-4">
            <div className="flex items-center gap-4 mb-4">
                 <span className="text-xs font-semibold text-slate-500 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50 backdrop-blur-md">
                    Last edited {new Date(activeNote.updatedAt).toLocaleDateString()} at {new Date(activeNote.updatedAt).toLocaleTimeString()}
                </span>
                {isAiWriting && (
                    <span className="text-pink-400 text-xs font-semibold flex items-center gap-2 animate-pulse">
                        <span className="w-1.5 h-1.5 bg-pink-400 rounded-full"></span>
                        AI Writing...
                    </span>
                )}
            </div>
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Untitled Note"
                className="w-full bg-transparent text-5xl font-bold text-slate-100 focus:text-white transition-all duration-300 placeholder-slate-700 focus:outline-none"
            />
        </div>

        {/* Editor Area */}
        <div className="flex-1 px-8 py-4 overflow-y-auto custom-scrollbar pb-32">
            <textarea
                ref={contentRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Start writing your thoughts here..."
                className="w-full h-full min-h-[500px] bg-transparent text-slate-300 text-lg leading-relaxed resize-none focus:outline-none placeholder-slate-800 selection:bg-pink-500/30 selection:text-white"
            />
            
             {/* Attachments Area in the flow */}
            {attachments.length > 0 && (
                <div className="mt-8 border-t border-slate-800/50 pt-6">
                    <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500 mb-4">Attachments</h3>
                    <div className="flex flex-wrap gap-3">
                        {attachments.map(att => (
                            <div key={att.id} className="group relative bg-[#192237] border border-slate-700/50 rounded-xl p-3 pr-8 flex items-center gap-3 hover:border-violet-500/50 transition-colors">
                                <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                                    <FileDocIcon className="w-5 h-5"/>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium text-slate-200 truncate max-w-[150px]">{att.name}</span>
                                    <span className="text-[10px] text-slate-500 uppercase">{att.type.split('/')[1]}</span>
                                </div>
                                <button 
                                    onClick={() => handleRemoveAttachment(att.id)} 
                                    className="absolute top-2 right-2 p-1 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>

      {/* Floating Toolbar / Footer */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl bg-[#192237]/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl z-20 p-2 px-4 transition-all duration-300">
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
                <VoiceControl onTranscriptionUpdate={handleTranscriptionUpdate} disabled={isAiWriting} />
                
                <div className="h-8 w-px bg-slate-700/50 mx-2 hidden md:block"></div>

                <label className="cursor-pointer group flex items-center gap-2 hover:bg-slate-700/50 text-slate-400 hover:text-white px-3 py-2 rounded-lg transition-all duration-200">
                    <UploadIcon className="w-5 h-5"/>
                    <span className="font-medium text-sm hidden sm:inline">Attach</span>
                    <input type="file" className="hidden" onChange={handleAttachment} />
                </label>
                
                <button 
                    onClick={handleAiAssist} 
                    disabled={isAiWriting} 
                    className="flex items-center gap-2 hover:bg-slate-700/50 text-slate-400 hover:text-white px-3 py-2 rounded-lg transition-all duration-200 disabled:opacity-50"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isAiWriting ? 'animate-spin text-pink-500' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                    </svg>
                    <span className="font-medium text-sm hidden sm:inline">{isAiWriting ? 'Thinking...' : 'AI Assist'}</span>
                </button>
            </div>

            <div className="flex items-center gap-2">
                <button onClick={handleExport} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-colors" title="Export Markdown">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                </button>
                 <button onClick={() => onDeleteNote(activeNote.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Delete Note">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
                <div className="h-8 w-px bg-slate-700/50 mx-1"></div>
                <button onClick={handleSave} className="bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-500 hover:to-violet-500 text-white px-6 py-2 rounded-lg font-semibold shadow-lg shadow-pink-900/20 transition-all duration-300 transform hover:-translate-y-0.5">
                    Save Note
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default NoteEditor;
