import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FiFile, FiLock, FiShare2, FiArrowLeft, FiImage, 
  FiFileText, FiDownload, FiUser, FiInfo, FiExternalLink, FiClock, FiCheck 
} from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import api, { getBaseUrl } from '../services/api';

export default function SharePage() {
  const { fileId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    fetchSharedFile();
  }, [fileId, user]);

  const fetchSharedFile = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/share/${fileId}`);
      setData(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'File not found or private');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAccess = async (permission = 'view') => {
    if (!user) {
      toast.error('You must be logged in to request access');
      navigate('/login', { state: { from: { pathname: `/share/${fileId}` } } });
      return;
    }

    setRequesting(true);
    try {
      await api.post('/share/request', { fileId, permission });
      toast.success('Access request submitted to owner');
      fetchSharedFile(); // Refresh state
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to request access');
    } finally {
      setRequesting(false);
    }
  };

  const formatBytes = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="mt-4 text-gray-500">Retrieving shared file...</p>
      </div>
    );
  }

  const { file, hasAccess, requestStatus, isOwner } = data;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 transition-opacity duration-300">
      <button 
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-8 font-medium transition-colors"
      >
        <FiArrowLeft /> Back to Files
      </button>

      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden flex flex-col md:flex-row">
        {/* File Preview/Icon placeholder */}
        <div className="md:w-1/2 bg-gray-50 flex items-center justify-center p-12 border-b md:border-b-0 md:border-r border-gray-100">
          {hasAccess && file.fileType.includes('image') ? (
            <img 
              src={`${getBaseUrl()}${file.fileUrl}`} 
              alt={file.originalName} 
              className="max-h-[300px] object-contain rounded-xl shadow-lg"
            />
          ) : (
            <div className="p-12 bg-white rounded-3xl shadow-sm border border-gray-100">
              {file.fileType.includes('pdf') ? (
                <FiFileText className="w-24 h-24 text-red-500" />
              ) : file.fileType.includes('image') ? (
                <FiImage className="w-24 h-24 text-blue-500" />
              ) : (
                <FiFile className="w-24 h-24 text-gray-400" />
              )}
            </div>
          )}
        </div>

        {/* Info & Actions */}
        <div className="md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-gray-900 leading-tight truncate" title={file.originalName}>
              {file.originalName}
            </h1>
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 font-medium">
              <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
                <FiInfo className="w-3.5 h-3.5" />
                {formatBytes(file.size)}
              </span>
              <span className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-md">
                <FiCheck className="w-3.5 h-3.5" />
                {file.fileType.split('/')[1].toUpperCase()}
              </span>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-3 text-gray-700">
              <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                <FiUser className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 uppercase tracking-wider font-bold">Uploaded by</span>
                <span className="text-sm font-semibold">{(file.owner?.email || file.ownerEmail || 'Unknown')} {isOwner && '(You)'}</span>
              </div>
            </div>
          </div>

          {hasAccess ? (
            <div className="space-y-3">
              <div className="p-4 bg-green-50 border border-green-100 rounded-xl mb-6">
                <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                  <FiCheck className="flex-shrink-0" /> Access Granted
                </p>
              </div>
              <a 
                href={`${getBaseUrl()}${file.fileUrl}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                <FiExternalLink /> Open File
              </a>
              <a 
                href={`${getBaseUrl()}${file.fileUrl}`} 
                download={file.originalName}
                className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white font-bold py-4 rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                <FiDownload /> Download
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-6 bg-amber-50 border border-amber-100 rounded-2xl">
                <h3 className="text-amber-800 font-bold flex items-center gap-2 mb-2">
                  <FiLock /> Access Required
                </h3>
                <p className="text-sm text-amber-700 leading-relaxed">
                  This file is private. You'll need permission from the owner to view or download it.
                </p>
              </div>

              {requestStatus === 'pending' ? (
                <div className="p-4 bg-gray-100 text-center rounded-2xl border border-gray-200">
                  <p className="text-sm font-bold text-gray-600 flex items-center justify-center gap-2">
                    <FiClock /> Request Pending...
                  </p>
                </div>
              ) : requestStatus === 'rejected' ? (
                <div className="space-y-3">
                  <div className="p-4 bg-red-50 text-center rounded-2xl border border-red-100">
                    <p className="text-sm font-bold text-red-600">Access Denied by Owner</p>
                  </div>
                  <button
                    onClick={() => handleRequestAccess()}
                    disabled={requesting}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all"
                  >
                    Request Access Again
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleRequestAccess()}
                  disabled={requesting}
                  className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {requesting ? (
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                  ) : (
                    <FiShare2 />
                  )}
                  Request Access
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

