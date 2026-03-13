'use client';
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, CheckCircle2, FileVideo, X } from 'lucide-react';
import clsx from 'clsx';

export default function UploadDropzone({ 
  jobId, 
  onUploadSuccess 
}: { 
  jobId: number; 
  onUploadSuccess: () => void 
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const arrayFiles = Array.from(newFiles).filter(
      (f) => f.type === 'application/pdf' || f.name.endsWith('.docx') || f.type === 'text/plain'
    );
    // Limit to 100
    setFiles(prev => [...prev, ...arrayFiles].slice(0, 100));
  };

  const removeFile = (idx: number) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const uploadBatch = async () => {
    if (files.length === 0) return;
    setUploading(true);
    setProgress(0);
    
    const token = localStorage.getItem('token');
    const formData = new FormData();
    files.forEach(f => formData.append('files', f));

    try {
      const res = await fetch(`http://localhost:8000/api/jobs/${jobId}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      if (res.ok) {
        setProgress(100);
        setTimeout(() => {
          setFiles([]);
          setUploading(false);
          onUploadSuccess();
        }, 1500);
      } else {
        alert("Upload failed.");
        setUploading(false);
      }
    } catch (err) {
      console.error(err);
      setUploading(false);
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-4">Bulk Resume Upload</h3>
      
      <div 
        className={clsx(
          "border-2 border-dashed rounded-xl p-12 text-center relative transition-colors",
          files.length > 0 ? "border-blue-500/50 bg-blue-500/5" : "border-neutral-700 hover:border-neutral-600 hover:bg-neutral-800/50"
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <input 
          type="file" 
          multiple 
          accept=".pdf,.docx,.txt"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => handleFiles(e.target.files)}
          ref={fileInputRef}
          disabled={uploading}
        />
        
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center">
            <UploadCloud size={32} className="text-blue-400" />
          </div>
          <div>
            <p className="text-white font-medium text-lg">Drag & drop resumes here</p>
            <p className="text-neutral-400 text-sm">Valid formats: PDF, DOCX, TXT. Max 100 files.</p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-between items-center text-sm font-medium">
            <span className="text-neutral-300">{files.length} selected</span>
            {uploading ? (
              <span className="text-blue-400 animate-pulse">Uploading and Processing...</span>
            ) : (
                <button onClick={() => setFiles([])} className="text-red-400 hover:underline">Clear all</button>
            )}
          </div>

          <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            {files.map((f, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between bg-neutral-950 px-4 py-2 rounded-lg border border-neutral-800"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileVideo size={16} className="text-neutral-500 flex-shrink-0" />
                  <span className="text-sm text-neutral-300 truncate">{f.name}</span>
                </div>
                {!uploading && (
                  <button onClick={() => removeFile(i)} className="text-neutral-500 hover:text-red-400 p-1">
                    <X size={14} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={uploadBatch}
            disabled={uploading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-3 rounded-xl shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {progress === 100 ? (
              <><CheckCircle2 size={18} /> Upload Complete</>
            ) : uploading ? (
              `Uploading... ${progress}%`
            ) : (
              'Run AI Analysis'
            )}
          </motion.button>
        </div>
      )}
    </div>
  );
}
