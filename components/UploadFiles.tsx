
import React, { useState, useEffect, useRef } from 'react';
import { AppView, UploadedFile } from '../types';

// Icons
import BrainIcon from './icons/BrainIcon';
import PlusIcon from './icons/PlusIcon';
import SearchIcon from './icons/SearchIcon';
import SunIcon from './icons/SunIcon';
import BellIcon from './icons/BellIcon';
import SettingsIcon from './icons/SettingsIcon';
import UserIcon from './icons/UserIcon';
import UploadIcon from './icons/UploadIcon';
import FilePdfIcon from './icons/FilePdfIcon';
import FileDocIcon from './icons/FileDocIcon';
import FileImageIcon from './icons/FileImageIcon';
import FileAudioIcon from './icons/FileAudioIcon';
import FileGenericIcon from './icons/FileGenericIcon';


interface UploadFilesProps {
  onNewNote: () => void;
  onSetView: (view: AppView) => void;
  onOpenInEditor: (file: UploadedFile) => void;
}

// Helper to decode text content from data URL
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
        return 'Error decoding file content.';
    }
};


const UploadFiles: React.FC<UploadFilesProps> = ({ onNewNote, onSetView, onOpenInEditor }) => {
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
    
    // Load files from localStorage
    useEffect(() => {
        try {
            const savedFiles = localStorage.getItem('smaRta-files');
            if (savedFiles) {
                setFiles(JSON.parse(savedFiles));
            }
        } catch (error) {
            console.error("Could not load files from localStorage", error);
        }
    }, []);

    // Save files to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('smaRta-files', JSON.stringify(files));
        } catch (error) {
            console.error("Could not save files to localStorage", error);
        }
    }, [files]);
    
    const processFiles = (fileList: FileList) => {
        Array.from(fileList).forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newFile: UploadedFile = {
                    id: Date.now().toString() + file.name,
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    url: event.target?.result as string,
                    createdAt: new Date().toISOString(),
                };
                setFiles(prev => [newFile, ...prev]);
            };
            reader.readAsDataURL(file);
        });
    }

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFiles(e.dataTransfer.files);
            e.dataTransfer.clearData();
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            processFiles(e.target.files);
        }
    }
    
    const handleDeleteFile = (id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id));
        if (selectedFile?.id === id) {
            setSelectedFile(null);
        }
    }

    const handleOpenFile = (file: UploadedFile) => {
        setSelectedFile(file);
    };

    const handleEditFile = () => {
        if (selectedFile) {
            onOpenInEditor(selectedFile);
            setSelectedFile(null);
        }
    }
    
    const formatBytes = (bytes: number, decimals = 2) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }
    
    const getFileIcon = (fileType: string) => {
        if (fileType.startsWith('image/')) return <FileImageIcon className="text-blue-400"/>;
        if (fileType.startsWith('audio/')) return <FileAudioIcon className="text-green-400"/>;
        if (fileType === 'application/pdf') return <FilePdfIcon className="text-red-400"/>;
        if (fileType.includes('document') || fileType.includes('word')) return <FileDocIcon className="text-sky-400"/>;
        return <FileGenericIcon className="text-slate-400"/>;
    }

    const filteredFiles = files.filter(file => 
        file.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderPreviewModal = () => {
        if (!selectedFile) return null;

        const isImage = selectedFile.type.startsWith('image/');
        const isAudio = selectedFile.type.startsWith('audio/');
        const isText = selectedFile.type.startsWith('text/') || 
                       selectedFile.name.match(/\.(txt|md|json|js|ts|jsx|tsx|html|css|csv|xml)$/i);
        
        let content;
        
        if (isImage) {
            content = <img src={selectedFile.url} alt={selectedFile.name} className="max-w-full max-h-full object-contain mx-auto rounded-lg shadow-lg" />;
        } else if (isAudio) {
            content = (
                <div className="flex flex-col items-center justify-center h-full gap-6">
                     <div className="w-32 h-32 bg-slate-800 rounded-full flex items-center justify-center shadow-inner">
                         <FileAudioIcon className="w-16 h-16 text-green-400" />
                     </div>
                     <audio controls src={selectedFile.url} className="w-full max-w-md" />
                </div>
            );
        } else if (isText) {
             const textContent = decodeContent(selectedFile.url);
             content = (
                 <div className="bg-slate-900 p-6 rounded-lg border border-slate-700 overflow-auto h-full shadow-inner custom-scrollbar">
                     <pre className="text-slate-300 font-mono text-sm whitespace-pre-wrap">{textContent}</pre>
                 </div>
             );
        } else {
            // Default/PDF
            content = (
                <iframe src={selectedFile.url} className="w-full h-full rounded-lg border border-slate-700 bg-white" title={selectedFile.name} />
            );
        }

        return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
                <div className="bg-[#192237] w-full max-w-5xl h-[85vh] rounded-2xl flex flex-col shadow-2xl border border-slate-700 overflow-hidden transform transition-all scale-100">
                    {/* Modal Header */}
                    <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between bg-[#111827]">
                        <div className="flex items-center gap-3">
                             <div className="p-2 bg-slate-800 rounded-lg">
                                 {getFileIcon(selectedFile.type)}
                             </div>
                             <div>
                                 <h2 className="text-lg font-bold text-white truncate max-w-md">{selectedFile.name}</h2>
                                 <p className="text-xs text-slate-400 uppercase tracking-wider">{selectedFile.type.split('/')[1] || 'FILE'} &bull; {formatBytes(selectedFile.size)}</p>
                             </div>
                        </div>
                        <button onClick={() => setSelectedFile(null)} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    
                    {/* Modal Content */}
                    <div className="flex-1 overflow-auto p-6 bg-[#0B1120] relative flex flex-col">
                        {content}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-6 py-4 border-t border-slate-700 bg-[#111827] flex items-center justify-end gap-3">
                        <button 
                            onClick={() => setSelectedFile(null)} 
                            className="px-4 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors font-medium"
                        >
                            Close
                        </button>
                        <button 
                            onClick={handleEditFile} 
                            className="px-6 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-violet-600 text-white font-bold hover:shadow-lg hover:shadow-pink-500/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                            </svg>
                            Edit & Annotate
                        </button>
                    </div>
                </div>
            </div>
        );
    }

  return (
    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto relative bg-[#0B1120]">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <UploadIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Upload Files</h1>
            <p className="text-slate-400">Organize and manage your files</p>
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
        <div 
            className={`relative border-2 border-dashed rounded-2xl p-8 mb-8 flex flex-col items-center justify-center text-center transition-colors duration-300 ${isDragOver ? 'border-pink-500 bg-slate-800/50' : 'border-slate-700'}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
        >
           <div className="w-20 h-20 bg-slate-900/50 rounded-full flex items-center justify-center mb-4">
              <UploadIcon className="text-sky-400 w-10 h-10"/>
           </div>
           <h2 className="text-xl font-bold text-white">Drag & drop files here</h2>
           <p className="text-slate-400 mb-6">or</p>
           <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple className="hidden"/>
           <button 
             onClick={() => fileInputRef.current?.click()}
             className='px-6 py-2 rounded-lg font-semibold text-white bg-sky-600 hover:bg-sky-700 transition-colors duration-300'
           >
             Browse Files
           </button>
        </div>

        {/* Uploaded Files List */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Uploaded Files ({filteredFiles.length})</h3>
             <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="Search by name..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-[#192237] border border-slate-700 rounded-lg pl-10 pr-4 py-2 w-64 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500" 
                />
            </div>
          </div>
          
          <div className="space-y-3">
             {filteredFiles.length > 0 ? filteredFiles.map(file => (
                 <div key={file.id} className="bg-[#192237] p-4 rounded-lg flex items-center justify-between hover:bg-slate-800/50 transition-colors duration-200">
                     <div 
                        className="flex items-center gap-4 cursor-pointer group"
                        onClick={() => handleOpenFile(file)}
                     >
                        {getFileIcon(file.type)}
                        <div>
                            <p className="font-semibold text-white truncate max-w-xs md:max-w-md group-hover:text-sky-400 group-hover:underline transition-all">
                                {file.name}
                            </p>
                            <p className="text-xs text-slate-400">
                               Uploaded on {new Date(file.createdAt).toLocaleDateString()} &bull; {formatBytes(file.size)}
                            </p>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        <button onClick={() => handleOpenFile(file)} className="text-slate-400 hover:text-white text-sm font-medium transition-colors">Open</button>
                        <a href={file.url} download={file.name} className="text-sky-400 hover:text-sky-300 text-sm font-medium transition-colors">Download</a>
                        <button onClick={() => handleDeleteFile(file.id)} className="text-red-400 hover:text-red-300 font-bold text-xl ml-2 transition-colors">&times;</button>
                     </div>
                 </div>
             )) : (
                <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-lg">
                    <p className="text-slate-400">No files uploaded yet. Drag files above to get started.</p>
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

      {/* Render Preview Modal */}
      {renderPreviewModal()}
    </div>
  );
};

export default UploadFiles;
