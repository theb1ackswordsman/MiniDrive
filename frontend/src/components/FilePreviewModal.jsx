import { createPortal } from 'react-dom';
import { 
  FiX, FiDownload, FiShare2, FiFile, 
  FiImage, FiFileText, FiChevronLeft, FiChevronRight 
} from 'react-icons/fi';
import { getBaseUrl } from '../services/api';

export default function FilePreviewModal({ file, onClose, onShare }) {
  const getPreviewUrl = () => {
    return `${getBaseUrl()}${file.fileUrl}`;
  };

  const getFileIcon = () => {
    if (file.fileType.includes('image')) return <FiImage className="w-16 h-16 text-blue-500" />;
    if (file.fileType.includes('pdf')) return <FiFileText className="w-16 h-16 text-red-500" />;
    return <FiFile className="w-16 h-16 text-gray-400" />;
  };

  const handleDownload = () => {
    window.open(`${getBaseUrl()}/api/files/download/${file._id}`, '_blank');
  };

  const isImage = file.fileType.includes('image');
  const isPdf = file.fileType.includes('pdf');

  return createPortal(
    <div className="fixed inset-0 z-[80] flex flex-col bg-black/90 backdrop-blur-sm transition-opacity duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-white">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <FiX className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            {getFileIcon()}
            <span className="font-medium truncate max-w-sm">{file.originalName}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={onShare}
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <FiShare2 className="w-5 h-5" />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button 
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors border border-white/20"
          >
            <FiDownload className="w-5 h-5" />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative flex items-center justify-center p-4 sm:p-8">
        {isImage ? (
          <img 
            src={getPreviewUrl()} 
            alt={file.originalName} 
            className="max-w-full max-h-full object-contain shadow-2xl rounded" 
          />
        ) : isPdf ? (
          <iframe 
            src={`${getPreviewUrl()}#toolbar=0`} 
            className="w-full h-full max-w-5xl bg-white rounded shadow-2xl"
            title={file.originalName}
          />
        ) : (
          <div className="flex flex-col items-center gap-4 text-white">
            <div className="p-8 bg-white/5 rounded-3xl border border-white/10">
              {getFileIcon()}
            </div>
            <p>No preview available for this file type</p>
            <button 
              onClick={handleDownload}
              className="mt-4 px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-colors"
            >
              Download to view
            </button>
          </div>
        )}
      </div>

      {/* Footer Navigation (Placeholder) */}
      <div className="p-6 flex justify-center gap-4">
        <button disabled className="p-2 bg-white/5 rounded-full text-white/30 cursor-not-allowed">
          <FiChevronLeft className="w-6 h-6" />
        </button>
        <button disabled className="p-2 bg-white/5 rounded-full text-white/30 cursor-not-allowed">
          <FiChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>,
    document.body
  );
}
