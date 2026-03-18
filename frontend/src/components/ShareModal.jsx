import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  FiX, FiLink, FiCheck, FiUsers, 
  FiGlobe, FiLock, FiSettings, FiTrash2,
  FiChevronDown, FiSend
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';

export default function ShareModal({ file, onClose, onShareUpdate }) {
  const { theme } = useTheme();
  const [isTogglingShare, setIsTogglingShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [permission, setPermission] = useState('view');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (email.length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await api.get(`/auth/search?query=${email}`);
        setSuggestions(res.data.users);
      } catch (error) {
        console.error('Search error:', error);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [email]);

  const handleToggleShare = async () => {
    setIsTogglingShare(true);
    try {
      const res = await api.post(`/files/share/${file._id}`);
      toast.success(res.data.message);
      if (onShareUpdate) onShareUpdate(file._id, { isShared: res.data.isShared });
    } catch (error) {
      toast.error('Failed to update share settings');
    } finally {
      setIsTogglingShare(false);
    }
  };

  const handleAddPerson = async (targetEmail = email) => {
    if (!targetEmail) return;
    setIsAdding(true);
    try {
      const res = await api.post('/share/add-person', {
        fileId: file._id,
        email: targetEmail,
        permission
      });
      toast.success(res.data.message);
      setEmail('');
      setSuggestions([]);
      setShowSuggestions(false);
      if (onShareUpdate) onShareUpdate(file._id, { sharedWith: res.data.sharedWith });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add person');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemovePerson = async (userId) => {
    try {
      const res = await api.post('/share/remove-person', {
        fileId: file._id,
        userId
      });
      toast.success(res.data.message);
      if (onShareUpdate) onShareUpdate(file._id, { sharedWith: res.data.sharedWith });
    } catch (error) {
      toast.error('Failed to remove person');
    }
  };

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/share/${file._id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success('Link copied');
    setTimeout(() => setCopied(false), 2000);
  };

  const ownerInitial = file.ownerEmail ? file.ownerEmail[0].toUpperCase() : 'M';

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className={`relative ${theme === 'dark' ? 'bg-[#1A0B2E] border border-white/10' : 'bg-[#f8fafd]'} rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden`}>
        {/* Header */}
        <div className={`px-6 py-4 flex items-center justify-between border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'}`}>
          <h3 className={`text-xl font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate pr-4`}>
            Share "{file.originalName}"
          </h3>
          <div className="flex items-center gap-2">
            <button className={`p-2 ${theme === 'dark' ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-gray-200/50 text-gray-500'} rounded-full transition-colors`}>
              <FiSettings className="w-5 h-5" />
            </button>
            <button 
              onClick={onClose}
              className={`p-2 ${theme === 'dark' ? 'hover:bg-white/5 text-gray-400' : 'hover:bg-gray-200/50 text-gray-500'} rounded-full transition-colors`}
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="px-6 pb-6 pt-6 space-y-6">
          {/* Add people input */}
          <div className="relative space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddPerson()}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Add people by email..."
                  className={`w-full ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:bg-white/10' : 'bg-white border-gray-300 text-gray-900'} rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600 transition-all shadow-sm`}
                  disabled={isAdding}
                />
                
                {/* Suggestions dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className={`absolute left-0 right-0 top-full mt-1 ${theme === 'dark' ? 'bg-[#1A0B2E] border-white/10' : 'bg-white border-gray-200'} rounded-lg shadow-lg z-50 overflow-hidden border`}>
                    {suggestions.map((user) => (
                      <button
                        key={user._id}
                        onClick={() => {
                          setEmail(user.email);
                          handleAddPerson(user.email);
                        }}
                        className={`w-full px-4 py-2 text-left text-sm ${theme === 'dark' ? 'hover:bg-white/5 text-gray-200' : 'hover:bg-gray-50 text-gray-700'} flex items-center gap-2`}
                      >
                        <div className={`w-6 h-6 rounded-full ${theme === 'dark' ? 'bg-white/10 text-gray-400' : 'bg-gray-200 text-gray-600'} flex items-center justify-center text-[10px] font-bold uppercase`}>
                          {user.email[0]}
                        </div>
                        {user.email}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-1">
                <select 
                  value={permission}
                  onChange={(e) => setPermission(e.target.value)}
                  className={`${theme === 'dark' ? 'bg-white/5 border-white/10 text-gray-300' : 'bg-white border-gray-300 text-gray-700'} rounded-lg px-2 py-3 text-xs font-medium focus:outline-none focus:border-primary-600 shadow-sm transition-colors border`}
                >
                  <option value="view">Viewer</option>
                  <option value="edit">Editor</option>
                </select>
                
                <button
                  onClick={() => handleAddPerson()}
                  disabled={!email || isAdding}
                  className="p-3 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white rounded-lg transition-all shadow-sm flex items-center justify-center active:scale-95"
                  title="Share"
                >
                  {isAdding ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <FiSend className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            <p className="text-[10px] text-gray-500 ml-1 bg-gray-50 w-fit px-2 py-0.5 rounded-full border border-gray-100 italic">
              Tip: Press Enter or click the send icon to share
            </p>
          </div>

          {/* People with access */}
          <section>
            <h4 className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-3`}>People with access</h4>
            <div className="space-y-4 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
              {/* Owner */}
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white font-medium shadow-sm">
                    {ownerInitial}
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Me (Owner)</p>
                    <p className="text-xs text-gray-500">{file.ownerEmail || 'you@example.com'}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">Owner</span>
              </div>

              {/* Shared Users */}
              {file.sharedWith && file.sharedWith.map((share) => (
                <div key={share.user?._id || share.user} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full ${theme === 'dark' ? 'bg-white/10 text-gray-300' : 'bg-gray-200 text-gray-600'} flex items-center justify-center font-medium uppercase transition-colors`}>
                      {share.email?.[0] || 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate`}>{share.email}</p>
                      <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">{share.permission}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleRemovePerson(share.user?._id || share.user)}
                    className={`p-2 ${theme === 'dark' ? 'text-gray-500 hover:text-red-400 hover:bg-white/5' : 'text-gray-400 hover:text-red-600 hover:bg-red-50'} rounded-full transition-all opacity-0 group-hover:opacity-100`}
                    title="Remove access"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* General access */}
          <section>
            <h4 className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} mb-3`}>General access</h4>
            <button 
              onClick={handleToggleShare}
              disabled={isTogglingShare}
              className={`w-full flex items-start justify-between p-3 rounded-xl ${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-gray-100'} transition-colors text-left group`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-1 p-2 rounded-full ${file.isShared ? (theme === 'dark' ? 'bg-green-500/10 text-green-400' : 'bg-green-100 text-green-700') : (theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-600')}`}>
                  {file.isShared ? <FiGlobe className="w-5 h-5" /> : <FiLock className="w-5 h-5" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {file.isShared ? 'Anyone with the link' : 'Restricted'}
                    </span>
                    <FiChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {file.isShared 
                      ? 'Anyone on the internet with the link can view' 
                      : 'Only people with access can open with the link'}
                  </p>
                </div>
              </div>
              {file.isShared && <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} font-medium mt-1`}>Viewer</span>}
            </button>
          </section>
        </div>

        {/* Footer */}
        <div className={`px-6 py-4 ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-200'} border-t flex items-center justify-between`}>
          <button 
            onClick={handleCopyLink}
            className={`flex items-center gap-2 px-4 py-2 border ${theme === 'dark' ? 'border-white/10 bg-white/5 text-primary-400 hover:bg-white/10' : 'border-gray-300 bg-white text-primary-700 hover:bg-gray-50'} rounded-full text-sm font-medium active:scale-95 transition-all shadow-sm`}
          >
            {copied ? <FiCheck className="w-4 h-4" /> : <FiLink className="w-4 h-4" />}
            Copy link
          </button>
          
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-full text-sm font-medium transition-colors shadow-sm active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
