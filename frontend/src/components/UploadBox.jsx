import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUploadCloud, FiFile, FiImage, FiFileText } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';

export default function UploadBox({ onUploadSuccess }) {
  const { theme } = useTheme();
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setProgress(0);

    try {
      await api.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        },
      });

      toast.success('File uploaded successfully!');
      window.dispatchEvent(new CustomEvent('refresh-storage'));
      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload file');
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpeg', '.jpg'],
      'image/png': ['.png'],
      'application/pdf': ['.pdf'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-[32px] p-12 text-center cursor-pointer transition-all duration-500 group relative overflow-hidden
          ${isDragActive 
            ? (theme === 'dark' ? 'border-primary-500 bg-primary-500/10' : 'border-primary-500 bg-primary-50') 
            : (theme === 'dark' ? 'border-white/10 hover:border-primary-500/50 hover:bg-white/5' : 'border-gray-200 hover:border-primary-400 hover:bg-gray-50/50')}
          ${isDragReject ? (theme === 'dark' ? 'border-red-500 bg-red-500/10' : 'border-red-500 bg-red-50') : ''}
          ${isUploading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <div className={`absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`}></div>
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center justify-center space-y-6 relative z-10">
          <div className={`p-6 rounded-[24px] ${isDragActive ? 'bg-primary-500 text-white shadow-xl shadow-primary-500/20' : (theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-500')} transition-all group-hover:scale-110 duration-500`}>
            <FiUploadCloud className="w-10 h-10" />
          </div>
          
          <div>
            <p className={`text-xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>
              {isDragActive
                ? 'Drop to sync'
                : 'Drag & drop to deploy'}
            </p>
            <p className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} font-medium`}>
              JPG, PNG, PDF formats up to 10MB
            </p>
          </div>
        </div>
      </div>

      {isUploading && (
        <div className="mt-8 space-y-3">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-primary-500">
            <span>Synchronizing...</span>
            <span>{progress}%</span>
          </div>
          <div className={`w-full ${theme === 'dark' ? 'bg-white/5' : 'bg-gray-100'} rounded-full h-2 overflow-hidden`}>
            <div 
              className="bg-primary-600 h-full rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(37,99,235,0.4)]" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}
