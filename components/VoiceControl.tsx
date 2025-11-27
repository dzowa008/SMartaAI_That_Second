

import React, { useState, useRef, useCallback } from 'react';
import { LiveServerMessage, LiveSession } from '@google/genai';
import { startVoiceTranscriptionSession, createBlob } from '../services/geminiService';
import MicIcon from './icons/MicIcon';
import StopIcon from './icons/StopIcon';

interface VoiceControlProps {
  onTranscriptionUpdate: (text: string) => void;
  disabled: boolean;
}

const VoiceControl: React.FC<VoiceControlProps> = ({ onTranscriptionUpdate, disabled }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState('Idle');
  
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = useCallback(async () => {
    if (isRecording) return;

    try {
      setStatus('Connecting...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      // FIX: Cast window to `any` to support `webkitAudioContext` for Safari without TypeScript errors.
      const context = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      audioContextRef.current = context;

      const source = context.createMediaStreamSource(stream);
      const scriptProcessor = context.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = scriptProcessor;

      scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
        const pcmBlob = createBlob(inputData);
        if (sessionPromiseRef.current) {
          sessionPromiseRef.current.then((session) => {
            session.sendRealtimeInput({ media: pcmBlob });
          });
        }
      };
      
      source.connect(scriptProcessor);
      scriptProcessor.connect(context.destination);

      sessionPromiseRef.current = startVoiceTranscriptionSession({
        onOpen: () => {
          setStatus('Recording... Speak now!');
          setIsRecording(true);
        },
        onMessage: (message: LiveServerMessage) => {
          if (message.serverContent?.inputTranscription) {
            const text = message.serverContent.inputTranscription.text;
            if (text) {
              onTranscriptionUpdate(text);
            }
          }
        },
        onError: (e: ErrorEvent) => {
          console.error('Session Error:', e);
          setStatus(`Error: ${e.message}`);
          stopRecording();
        },
        onClose: () => {
          setStatus('Session closed');
        },
      });

    } catch (error) {
      console.error('Failed to start recording:', error);
      setStatus('Error: Could not access microphone.');
    }
  }, [isRecording, onTranscriptionUpdate]);

  const stopRecording = useCallback(() => {
    if (!isRecording && !sessionPromiseRef.current) return;

    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => {
        session.close();
      });
      sessionPromiseRef.current = null;
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setIsRecording(false);
    setStatus('Idle');
  }, [isRecording]);


  return (
    <div className="flex items-center gap-4 p-2 bg-slate-800/50 rounded-lg">
      <button
        onClick={isRecording ? stopRecording : startRecording}
        disabled={disabled}
        className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed ${
          isRecording 
          ? 'bg-red-500 hover:bg-red-600 focus:ring-red-500' 
          : 'bg-teal-500 hover:bg-teal-600 focus:ring-teal-500'
        }`}
        aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
      >
        {isRecording ? <StopIcon className="w-6 h-6 text-white" /> : <MicIcon className="w-6 h-6 text-white" />}
      </button>
      <div className="flex flex-col">
        <span className="text-sm font-medium text-slate-300">Voice Note</span>
        <span className="text-xs text-slate-400 animate-pulse">{status}</span>
      </div>
    </div>
  );
};

export default VoiceControl;