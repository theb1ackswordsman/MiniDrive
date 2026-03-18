import { useState, useEffect } from 'react';
import { 
  FiGrid, FiList, FiChevronRight, FiInfo, 
  FiArrowDown, FiSearch, FiX 
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';

import UploadBox from '../components/UploadBox';
import FileCard from '../components/FileCard';
import FileRow from '../components/FileRow';
import AccessRequestPanel from '../components/AccessRequestPanel';

export default function Dashboard({ category = 'all' }) {
  const { theme } = useTheme();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'grid' or 'list'
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const url = category === 'shared' 
        ? '/share/shared-with-me' 
        : `/files/myfiles?category=${category}&search=${searchQuery}`;
      
      const response = await api.get(url);
      const fetchedFiles = response?.data?.files || [];
      setFiles(fetchedFiles);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load files');
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
    
    const handleOpenUpload = () => setShowUploadModal(true);
    const handleSearch = (e) => setSearchQuery(e.detail);

    window.addEventListener('open-upload', handleOpenUpload);
    window.addEventListener('search-drive', handleSearch);

    return () => {
      window.removeEventListener('open-upload', handleOpenUpload);
      window.removeEventListener('search-drive', handleSearch);
    };
  }, [category, searchQuery]);

  const handleUploadSuccess = () => {
    fetchFiles();
    setShowUploadModal(false);
  };

  const handleDeleteFile = (deletedId) => {
    setFiles(files.filter(f => f._id !== deletedId));
  };

  const handleUpdateFile = (updatedFile) => {
    // If we are in a specific category (starred/trash) and the file no longer belongs
    if ((category === 'starred' && !updatedFile.isStarred) || 
        (category === 'trash' && !updatedFile.isTrashed) ||
        (category === 'all' && updatedFile.isTrashed)) {
      setFiles(files.filter(f => f._id !== updatedFile._id));
    } else {
      setFiles(files.map(f => f._id === updatedFile._id ? { ...f, ...updatedFile } : f));
    }
  };

  const getPageTitle = () => {
    switch (category) {
      case 'starred': return 'Starred';
      case 'trash': return 'Trash';
      case 'recent': return 'Recent';
      case 'shared': return 'Shared with me';
      default: return 'My Drive';
    }
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header / Breadcrumbs */}
      <div className="flex items-center justify-between mb-4">
        <div className={`flex items-center gap-2 text-xl font-medium px-2 py-1 ${theme === 'dark' ? 'text-white hover:bg-white/5' : 'text-gray-700 hover:bg-gray-100'} rounded-lg cursor-pointer transition-colors`}>
          <span>{getPageTitle()}</span>
          <FiChevronRight className={`w-4 h-4 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'} mt-1`} />
        </div>
        
        <div className={`flex items-center gap-2 ${theme === 'dark' ? 'bg-white/5' : 'bg-gray-100'} p-1 rounded-full`}>
          <button 
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-full transition-all ${viewMode === 'list' ? (theme === 'dark' ? 'bg-primary-600 text-white shadow-lg' : 'bg-white shadow-sm text-primary-600') : 'text-gray-500'}`}
          >
            <FiList className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-full transition-all ${viewMode === 'grid' ? (theme === 'dark' ? 'bg-primary-600 text-white shadow-lg' : 'bg-white shadow-sm text-primary-600') : 'text-gray-500'}`}
          >
            <FiGrid className="w-4 h-4" />
          </button>
          <div className={`w-px h-4 ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-300'} mx-1`}></div>
          <button className="p-1.5 text-gray-500 hover:text-gray-700">
            <FiInfo className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Files Content */}
      <div className="flex-1 overflow-auto min-h-0">
        {loading ? (
          <div className="flex justify-center items-center py-40">
            <div className={`w-10 h-10 border-4 ${theme === 'dark' ? 'border-white/10' : 'border-primary-200'} border-t-primary-600 rounded-full animate-spin`}></div>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className={`w-48 h-48 ${theme === 'dark' ? 'bg-white/5' : 'bg-gray-50'} rounded-full flex items-center justify-center mb-6`}>
              <img 
                src={category === 'trash' 
                  ? "https://ssl.gstatic.com/docs/doclist/images/empty_state_trash_v2.svg" 
                  : "https://ssl.gstatic.com/docs/doclist/images/empty_state_my_drive_v2.svg"} 
                alt="Empty State" 
                className={`w-32 h-32 ${theme === 'dark' ? 'opacity-50 invert' : ''}`} 
              />
            </div>
            <h2 className={`text-xl font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-2`}>
              {category === 'trash' ? 'No files in trash' : 'A place for all of your files'}
            </h2>
            <p className="text-gray-500 max-w-sm">
              {category === 'trash' ? 'Items in trash will be deleted forever after 30 days.' : 'Use the "New" button to upload documents, images, and more.'}
            </p>
          </div>
        ) : (
          <div className="mt-2">
            {viewMode === 'list' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className={`border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-200'} text-xs font-semibold text-gray-500 uppercase tracking-wider`}>
                    <th className="px-4 py-3 font-medium min-w-[300px]">Name <FiArrowDown className="inline ml-1" /></th>
                    <th className="px-4 py-3 font-medium">Owner</th>
                    <th className="px-4 py-3 font-medium">Last modified</th>
                    <th className="px-4 py-3 font-medium">File size</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {files.map(file => (
                    <FileRow 
                      key={file._id} 
                      file={file} 
                      onDelete={handleDeleteFile} 
                      onUpdate={handleUpdateFile} 
                    />
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {files.map(file => (
                  <FileCard 
                    key={file._id} 
                    file={file} 
                    onDelete={handleDeleteFile} 
                    onUpdate={handleUpdateFile} 
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upload Modal Overlay */}
      {showUploadModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowUploadModal(false)}></div>
          <div className={`relative ${theme === 'dark' ? 'bg-[#1A0B2E] border border-white/10' : 'bg-white'} rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200`}>
            <div className={`p-6 flex items-center justify-between border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'}`}>
              <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Upload Files</h3>
              <button 
                onClick={() => setShowUploadModal(false)}
                className={`p-2 ${theme === 'dark' ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-gray-100 text-gray-500'} rounded-full transition-colors`}
              >
                <FiX className="w-6 h-6" />
              </button>
            </div>
            <div className="p-8">
              <UploadBox onUploadSuccess={handleUploadSuccess} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
