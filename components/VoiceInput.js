'use client';

import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VoiceInput({ onTranscriptComplete, isProcessing }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'vi-VN';
      recognitionRef.current.interimResults = true;
      // Tắt continuous để trình duyệt tự ngắt khi im lặng
      recognitionRef.current.continuous = false;

      recognitionRef.current.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setError("Microphone bị từ chối. Vui lòng cấp quyền trong cài đặt trình duyệt.");
        } else if (event.error !== 'no-speech') {
          setError(`Lỗi nhận diện: ${event.error}`);
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        // Tự động gọi hoàn tất khi ngừng nói
        setTranscript(prev => {
          if (prev.trim()) {
            onTranscriptComplete(prev.trim());
          }
          return ''; // Reset sau khi gửi
        });
      };
    }
  }, [onTranscriptComplete]);

  const toggleListening = () => {
    setError(null);

    if (!recognitionRef.current) {
      setError("Trình duyệt không hỗ trợ Web Speech API (Vui lòng dùng Chrome, Edge hoặc Safari)");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setTranscript('');
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Recognition start error:', err);
        setError("Không thể khởi động bộ thu âm. Hãy kiểm tra quyền truy cập Microphone của trang web.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto py-4">
      {/* Error Message Section */}
      {error && (
        <div className="fixed top-4 left-4 right-4 z-[60] p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl shadow-lg animate-in fade-in slide-in-from-top-2">
          <span>{error}</span>
        </div>
      )}

      {/* Main Recording Button - FAB Position on Mobile, Static on Desktop */}
      <div className="fixed bottom-6 right-6 md:static z-50">
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleListening}
            disabled={isProcessing}
            className={`relative z-10 w-20 h-20 md:w-32 md:h-32 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl select-none touch-manipulation ${
              isListening 
                ? 'bg-red-500 hover:bg-red-600 shadow-red-200 ring-4 ring-red-100' 
                : 'bg-primary hover:bg-primary-hover shadow-blue-200 ring-4 ring-blue-50'
            } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isProcessing ? (
              <Loader2 className="w-8 h-8 md:w-12 md:h-12 text-white animate-spin" />
            ) : isListening ? (
              <MicOff className="w-8 h-8 md:w-12 md:h-12 text-white" />
            ) : (
              <Mic className="w-8 h-8 md:w-12 md:h-12 text-white" />
            )}
          </motion.button>
          
          {isListening && (
            <motion.div
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="absolute inset-0 bg-red-400 rounded-full"
            />
          )}

          {/* Desktop Instruction Text */}
          <div className="hidden md:block absolute -bottom-16 left-1/2 -translate-x-1/2 w-64 text-center">
            <h2 className="text-xl font-bold text-slate-800 mb-1">
              {isListening ? 'Đang lắng nghe...' : isProcessing ? 'Đang xử lý...' : 'Bấm để nói'}
            </h2>
          </div>
        </div>
      </div>

      {/* Floating Transcript Bubble on Mobile, Centered on Desktop */}
      <AnimatePresence>
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed bottom-32 right-6 left-6 md:static md:w-full md:mt-24 z-50 p-6 bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-slate-100 md:min-h-[100px]"
          >
            <div className="flex items-center gap-2 mb-2 text-primary font-bold text-xs uppercase tracking-widest">
              <span className="flex h-2 w-2 rounded-full bg-primary animate-ping" />
              Đang ghi âm...
            </div>
            <p className="text-slate-800 leading-relaxed italic text-lg md:text-xl">
              {transcript}
              {isListening && <span className="inline-block w-1.5 h-6 ml-1 bg-primary animate-pulse" />}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
