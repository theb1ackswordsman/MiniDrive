import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { FiClock, FiCheck, FiX, FiShield, FiInbox } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';

export default function AccessRequestPanel() {
  const { theme } = useTheme();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/share/requests/mine');
      setRequests(response.data.requests);
    } catch (error) {
      toast.error('Failed to load access requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (requestId, action) => {
    setProcessingId(requestId);
    try {
      await api.post(`/share/${action}`, { requestId });
      toast.success(`Request ${action}d successfully`);
      
      // Update local state rather than refetching
      setRequests(prev => prev.map(req => 
        req._id === requestId ? { ...req, status: `${action}d` } : req
      ));
    } catch (error) {
      toast.error(`Failed to ${action} request`);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const pastRequests = requests.filter(r => r.status !== 'pending');

  if (requests.length === 0) {
    return (
      <div className={`text-center py-12 px-6 border ${theme === 'dark' ? 'border-white/5 bg-white/5' : 'border-gray-100 bg-gray-50/50'} rounded-3xl transition-colors`}>
        <FiInbox className="w-12 h-12 text-gray-300 mx-auto mb-4 opacity-50" />
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} font-medium`}>All communications clear. No pending requests.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pendingRequests.length > 0 && (
        <div>
          <h3 className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-4 flex items-center gap-2.5 uppercase tracking-widest`}>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]"></span>
            Pending Approval ({pendingRequests.length})
          </h3>
          <div className="space-y-3">
            {pendingRequests.map(req => (
              <RequestCard 
                key={req._id} 
                request={req} 
                onAction={handleAction} 
                isProcessing={processingId === req._id} 
              />
            ))}
          </div>
        </div>
      )}

      {pastRequests.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-3">Past Requests</h3>
          <div className="space-y-3 opacity-75">
            {pastRequests.map(req => (
              <RequestCard 
                key={req._id} 
                request={req} 
                readOnly 
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RequestCard({ request, onAction, isProcessing, readOnly }) {
  const { theme } = useTheme();
  const getStatusColor = (status) => {
    switch(status) {
      case 'approved': return theme === 'dark' ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-700';
      case 'rejected': return theme === 'dark' ? 'bg-red-500/10 text-red-400' : 'bg-red-100 text-red-700';
      default: return theme === 'dark' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-yellow-100 text-yellow-700';
    }
  };

  return (
    <div className={`${theme === 'dark' ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white border-gray-100 hover:border-primary-100 hover:shadow-md'} border text-sm rounded-2xl p-6 transition-all flex flex-col sm:flex-row gap-6 justify-between sm:items-center group`}>
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2.5 mb-2">
          <span className={`font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>{request.requester.email}</span>
          <span className="text-gray-400 font-medium">requested</span>
          <span className={`inline-flex items-center gap-1.5 font-black ${theme === 'dark' ? 'text-primary-400 bg-white/5' : 'text-primary-700 bg-primary-50'} px-3 py-1 rounded-full text-[10px] uppercase tracking-widest`}>
            <FiShield className="w-3.5 h-3.5" />
            {request.permission} access
          </span>
        </div>
        <div className={`text-gray-400 mb-3 truncate max-w-md font-medium`}>
          Object: <strong className={`${theme === 'dark' ? 'text-gray-200' : 'text-gray-900'} font-black italic`}>{request.file.originalName}</strong>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest">
          <FiClock className="w-3.5 h-3.5" />
          {(() => {
            try {
              return request.createdAt ? format(new Date(request.createdAt), 'MMM d, yyyy • h:mm a') : 'Unknown date';
            } catch (e) {
              return 'Invalid date';
            }
          })()}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {readOnly ? (
          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] ${getStatusColor(request.status)} shadow-sm`}>
            {request.status}
          </span>
        ) : (
          <>
            <button
              onClick={() => onAction(request._id, 'reject')}
              disabled={isProcessing}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 text-[10px] font-black uppercase tracking-widest ${theme === 'dark' ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 bg-red-50 hover:bg-red-100'} rounded-xl transition-all active:scale-95 disabled:opacity-50`}
            >
              <FiX className="w-4 h-4" /> Reject
            </button>
            <button
              onClick={() => onAction(request._id, 'approve')}
              disabled={isProcessing}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 text-[10px] font-black uppercase tracking-widest bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all shadow-lg shadow-primary-500/20 active:scale-95 disabled:opacity-50"
            >
              <FiCheck className="w-4 h-4" /> Approve
            </button>
          </>
        )}
      </div>
    </div>
  );
}
