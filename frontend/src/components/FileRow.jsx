import { useState } from 'react';
import { 
  FiFile, FiImage, FiFileText, FiTrash2, 
  FiShare2, FiLink, FiCheck, FiMoreVertical, 
  FiUsers, FiStar, FiRotateCcw, FiDownload
} from 'react-icons/fi';
import { format } from 'date-fns';
import { getBaseUrl } from '../services/api';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../hooks/useAuth';

import ShareModal from './ShareModal';
import FilePreviewModal from './FilePreviewModal';

export default function FileRow({ file, onDelete, onUpdate }) {
  const { theme } = useTheme();
  const { user } = useAuth();
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  const formatBytes = (bytes) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const getFileIcon = () => {
    if (file.fileType.includes('image')) return <FiImage className="w-5 h-5 text-blue-500" />;
    if (file.fileType.includes('pdf')) return <FiFileText className="w-5 h-5 text-red-500" />;
    return <FiFile className="w-5 h-5 text-gray-400" />;
  };

  const handleStar = async (e) => {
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
    e.stopPropagation();
    window.open(`${getBaseUrl()}/api/files/download/${file._id}`, '_blank');
  };

  const openPreviewModal = (e) => {
    e.stopPropagation();
    setShowPreviewModal(true);
  };

  return (
    <>
      <tr 
        onClick={openPreviewModal}
        className={`group ${theme === 'dark' ? 'hover:bg-white/5 border-white/5' : 'hover:bg-gray-100/50 border-gray-100'} cursor-pointer border-b last:border-0 transition-colors duration-200`}
      >
        <td className="py-3 px-4 flex items-center gap-3">
          <button 
            onClick={handleStar}
            className={`p-1 rounded-full transition-colors ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-gray-200'} ${file.isStarred ? 'text-yellow-500 opacity-100' : 'text-gray-400 opacity-0 group-hover:opacity-100'}`}
          >
            <FiStar className={`w-4 h-4 ${file.isStarred ? 'fill-current' : ''}`} />
          </button>
          {getFileIcon()}
          <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'} truncate max-w-[300px]`} title={file.originalName}>
            {file.originalName}
          </span>
        </td>
        <td className="py-3 px-4">
          <div className="flex items-center gap-2">
            <div className={`w-6 h-6 rounded-full ${theme === 'dark' ? 'bg-primary-500/20 text-primary-400' : 'bg-primary-600 text-white'} flex items-center justify-center text-[10px] font-black shadow-sm`}>
              {(file.ownerEmail?.[0] || 'M').toUpperCase()}
            </div>
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} font-medium`}>
              {file.ownerEmail === user?.email || file.ownerEmail === 'me' ? 'Me' : (file.ownerEmail || 'Unknown')}
            </span>
          </div>
        </td>
        <td className={`py-3 px-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} font-medium`}>
          {(() => {
            try {
              return file.createdAt ? format(new Date(file.createdAt), 'MMM d, yyyy') : 'No date';
            } catch (e) {
              return 'Invalid date';
            }
          })()}
        </td>
        <td className={`py-3 px-4 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} font-medium`}>
          {formatBytes(file.size)}
        </td>
        <td className="py-3 px-4 text-right">
          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {!file.isTrashed ? (
              <>
                <button
                  onClick={handleDownload}
                  className="p-2 rounded-full hover:bg-gray-200 text-gray-400 hover:text-green-600 transition-colors"
                  title="Download"
                >
                  <FiDownload className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => { e.stopPropagation(); setShowShareModal(true); }}
                  className={`p-2 rounded-full hover:bg-gray-200 transition-colors ${file.isShared ? 'text-primary-600' : 'text-gray-400'}`}
                  title="Share"
                >
                  <FiUsers className="w-4 h-4" />
                </button>

                <button
                  onClick={handleTrash}
                  className="p-2 rounded-full hover:bg-gray-200 text-gray-400 hover:text-red-600 transition-colors"
                  title="Move to Trash"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleTrash}
                  className="p-2 rounded-full hover:bg-gray-200 text-gray-400 hover:text-primary-600 transition-colors"
                  title="Restore"
                >
                  <FiRotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={handleDeletePermanent}
                  className="p-2 rounded-full hover:bg-gray-200 text-gray-400 hover:text-red-600 transition-colors"
                  title="Delete permanently"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </td>
      </tr>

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
