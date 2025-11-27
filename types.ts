export interface Attachment {
  id: string;
  name: string;
  type: string; // MIME type
  url: string; // Data URL
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  attachments: Attachment[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export type AppView = 'dashboard' | 'editor' | 'quiz' | 'chat' | 'audioRecorder' | 'upload';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Recording {
  id: string;
  title: string;
  audioURL: string;
  duration: number; // in seconds
  createdAt: string;
}

export interface UploadedFile {
    id: string;
    name: string;
    type: string;
    size: number; // in bytes
    url: string; // Data URL
    createdAt: string;
}