import { useState, useEffect } from 'react';
import { FiBell, FiMail, FiCheckCircle, FiXCircle, FiInfo, FiCheck, FiX, FiExternalLink } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useTheme } from '../hooks/useTheme';

export default function NotificationList({ onClose }) {
  const { theme } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications || []);
    } catch (error) {
      console.error('Fetch notifications error:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      console.error('Mark read error:', error);
    }
  };

  const handleApprove = async (e, notification) => {
    e.stopPropagation();
    setProcessingId(notification._id);
    try {
      await api.post('/share/approve', { requestId: notification.relatedId });
      toast.success('Access approved');
      await markAsRead(notification._id);
      fetchNotifications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (e, notification) => {
    e.stopPropagation();
    setProcessingId(notification._id);
    try {
      await api.post('/share/reject', { requestId: notification.relatedId });
      toast.success('Access rejected');
      await markAsRead(notification._id);
      fetchNotifications();
    } catch (error) {
      toast.error('Failed to reject');
    } finally {
      setProcessingId(null);
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'share': return <FiMail className="text-blue-500" />;
      case 'request': return <FiInfo className="text-amber-500" />;
      case 'approve': return <FiCheckCircle className="text-green-500" />;
      case 'reject': return <FiXCircle className="text-red-500" />;
      default: return <FiBell />;
    }
  };

  return (
    <div className={`absolute right-0 mt-2 w-80 sm:w-96 ${theme === 'dark' ? 'bg-[#1A0B2E] border-white/10' : 'bg-white border-gray-100'} rounded-2xl shadow-2xl z-50 overflow-hidden border`}>
      <div className={`px-4 py-3 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'} border-b flex items-center justify-between`}>
        <h3 className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Notifications</h3>
        <button 
          onClick={markAllRead}
          className="text-xs font-medium text-primary-600 hover:text-primary-700"
        >
          Mark all as read
        </button>
      </div>

      <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="p-8 text-center">
            <div className={`animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto`}></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <FiBell className="w-12 h-12 mx-auto mb-2 opacity-20" />
            <p className="text-sm font-medium">Clear communication</p>
          </div>
        ) : (
          <div className={`divide-y ${theme === 'dark' ? 'divide-white/5' : 'divide-gray-50'}`}>
            {notifications.map((n) => (
              <div 
                key={n._id}
                onClick={() => markAsRead(n._id)}
                className={`p-4 transition-colors cursor-pointer flex gap-3 ${theme === 'dark' ? (n.isRead ? 'hover:bg-white/5' : 'bg-primary-500/5 hover:bg-primary-500/10') : (n.isRead ? 'hover:bg-gray-50' : 'bg-primary-50/50')}`}
              >
                <div className={`mt-1 h-fit p-2 rounded-full ${theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-white border-gray-100'} shadow-sm border`}>
                  {getIcon(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-tight ${!n.isRead ? (theme === 'dark' ? 'font-black text-white' : 'font-semibold text-gray-900') : (theme === 'dark' ? 'text-gray-400' : 'text-gray-600')}`}>
                    {n.message}
                  </p>
                  
                  {/* Action Buttons for requests */}
                  {n.type === 'request' && !n.isRead && (
                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={(e) => handleApprove(e, n)}
                        disabled={processingId === n._id}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-black py-2 rounded-lg transition-all active:scale-95 disabled:opacity-50"
                      >
                        {processingId === n._id ? (
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <FiCheck className="w-3 h-3" />
                        )}
                        Approve
                      </button>
                      <button
                        onClick={(e) => handleReject(e, n)}
                        disabled={processingId === n._id}
                        className={`flex-1 flex items-center justify-center gap-1.5 ${theme === 'dark' ? 'bg-white/5 text-gray-300 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'} text-xs font-black py-2 rounded-lg transition-all active:scale-95 disabled:opacity-50`}
                      >
                        <FiX className="w-3 h-3" />
                        Ignore
                      </button>
                    </div>
                  )}

                  {/* View button for shares/approvals */}
                  {(n.type === 'share' || n.type === 'approve') && (
                    <div className="flex items-center gap-2 mt-2">
                       <a
                        href={`/share/${n.file?._id || n.file}`}
                        onClick={(e) => { e.stopPropagation(); markAsRead(n._id); }}
                        className="text-xs font-black text-primary-500 hover:text-primary-600 flex items-center gap-1 group"
                      >
                        <FiExternalLink className="w-3 h-3 group-hover:scale-110 transition-transform" /> View File
                      </a>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                      {(() => {
                        try {
                          return n.createdAt ? formatDistanceToNow(new Date(n.createdAt), { addSuffix: true }) : 'Recently';
                        } catch (e) {
                          return 'Recently';
                        }
                      })()}
                    </span>
                    {!n.isRead && (
                      <span className="w-2 h-2 bg-primary-600 rounded-full shadow-[0_0_8px_rgba(37,99,235,0.6)]"></span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`px-4 py-3 ${theme === 'dark' ? 'bg-white/5' : 'bg-gray-50'} border-t ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'} text-center`}>
        <button 
          onClick={onClose}
          className={`text-xs font-black ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'} uppercase tracking-widest transition-colors`}
        >
          Dismiss Panel
        </button>
      </div>
    </div>
  );
}
