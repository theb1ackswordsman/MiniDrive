import { useState } from 'react';
import { 
  FiFile, FiImage, FiFileText, FiTrash2, FiShare2, 
  FiClock, FiHardDrive, FiLink, FiCheck, FiUsers,
  FiStar, FiRotateCcw, FiDownload
} from 'react-icons/fi';
import { format } from 'date-fns';
import { getBaseUrl } from '../services/api';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';

import ShareModal from './ShareModal';
import FilePreviewModal from './FilePreviewModal';

export default function FileCard({ file, onDelete, onUpdate }) {
  const { theme } = useTheme();
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Format file size
  const formatBytes = (bytes, decimals = 2) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  // Format date
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM d, yyyy');
    } catch {
      return 'Unknown date';
    }
  };

  // Get file icon based on type
  const getFileIcon = () => {
    if (file.fileType.includes('image')) return <FiImage className="w-8 h-8 text-blue-500" />;
    if (file.fileType.includes('pdf')) return <FiFileText className="w-8 h-8 text-red-500" />;
    return <FiFile className="w-8 h-8 text-gray-500" />;
  };

  const getPreviewUrl = () => {
    return `${getBaseUrl()}${file.fileUrl}`;
  };

  const handleStar = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/files/star/${file._id}`);
      onUpdate({ ...file, isStarred: res.data.isStarred });
      toast.success(res.data.message);
    } catch (error) {
      toast.error('Failed to update star');
    }
  };

  const handleTrash = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await api.post(`/files/trash/${file._id}`);
      onUpdate({ ...file, isTrashed: res.data.isTrashed });
      window.dispatchEvent(new CustomEvent('refresh-storage'));
      toast.success(res.data.message);
    } catch (error) {
      toast.error('Failed to update trash');
    }
  };

  const handleDeletePermanent = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm(`Delete ${file.originalName} permanently? This cannot be undone.`)) return;
    setIsActionLoading(true);
    try {
      await api.delete(`/files/${file._id}`);
      toast.success('Deleted permanently');
      window.dispatchEvent(new CustomEvent('refresh-storage'));
      onDelete(file._id);
    } catch (error) {
      toast.error('Failed to delete');
      setIsActionLoading(false);
    }
  };

  const handleDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();
    window.open(`${getBaseUrl()}/api/files/download/${file._id}`, '_blank');
  };

  const openPreviewModal = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowPreviewModal(true);
  };

  return (
    <>
      <div 
        onClick={openPreviewModal}
        className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5 hover:bg-white/5 hover:shadow-primary-500/10' : 'bg-white border-gray-200 hover:shadow-lg'} rounded-xl border overflow-hidden transition-all duration-200 group flex flex-col h-full relative cursor-pointer shadow-sm`}
      >
        {/* Star Button */}
        <button 
          onClick={handleStar}
          className={`absolute top-2 right-2 z-10 p-1.5 rounded-full ${theme === 'dark' ? 'bg-black/40 hover:bg-black/60' : 'bg-white/80 hover:bg-white shadow-sm'} backdrop-blur-sm transition-all ${file.isStarred ? 'text-yellow-500 opacity-100' : 'text-gray-400 opacity-0 group-hover:opacity-100'}`}
        >
          <FiStar className={`w-4 h-4 ${file.isStarred ? 'fill-current' : ''}`} />
        </button>

        {/* Top area - Preview */}
        <div 
          onClick={openPreviewModal}
          className={`h-40 ${theme === 'dark' ? 'bg-black/20' : 'bg-gray-50'} relative flex items-center justify-center border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'} overflow-hidden`}
        >
          {file.fileType.includes('image') ? (
            <img 
              src={getPreviewUrl()} 
              alt={file.originalName} 
              className="w-full h-full object-cover" 
              loading="lazy"
            />
          ) : (
            getFileIcon()
          )}
          
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className={`${theme === 'dark' ? 'bg-white/10 text-white border-white/10' : 'bg-white/90 text-gray-700 border-gray-100'} px-3 py-1.5 rounded-full text-xs font-medium shadow-sm backdrop-blur-sm border`}>
              Share File
            </div>
          </div>
        </div>

        {/* Content area */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-3">
            <h3 className={`font-semibold ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'} truncate flex-1`} title={file.originalName}>
              {file.originalName}
            </h3>
          </div>

          <div className="space-y-2 mt-auto text-xs text-gray-500 mb-4">
            <div className="flex items-center gap-2">
              <FiHardDrive className="w-3 h-3" />
              <span>{formatBytes(file.size)}</span>
            </div>
            <div className="flex items-center gap-2">
              <FiClock className="w-3 h-3" />
              <span>{formatDate(file.createdAt)}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={`flex items-center justify-between pt-3 border-t ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'} mt-auto`}>
            {!file.isTrashed ? (
              <>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleDownload}
                    className="p-1.5 rounded-md text-gray-400 hover:text-green-600 hover:bg-green-50 transition-colors"
                    title="Download"
                  >
                    <FiDownload className="w-4 h-4" />
                  </button>

                  <button
                    onClick={(e) => { e.stopPropagation(); setShowShareModal(true); }}
                    className={`p-1.5 rounded-md transition-colors ${
                      file.isShared 
                        ? 'text-primary-600 hover:bg-primary-50' 
                        : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                    }`}
                    title="Share"
                  >
                    <FiUsers className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleTrash}
                  className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Move to Trash"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleTrash}
                  className="p-1.5 rounded-md text-gray-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                  title="Restore"
                >
                  <FiRotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDeletePermanent}
                  className="p-1.5 rounded-md text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete permanently"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {showPreviewModal && (
        <FilePreviewModal 
          file={file} 
          onClose={() => setShowPreviewModal(false)}
          onShare={() => {
            setShowPreviewModal(false);
            setShowShareModal(true);
          }}
        />
      )}

      {showShareModal && (
        <ShareModal 
          file={file} 
          onClose={() => setShowShareModal(false)} 
          onShareUpdate={(id, updates) => onUpdate({ ...file, ...updates })} 
        />
      )}
    </>
  );
}
