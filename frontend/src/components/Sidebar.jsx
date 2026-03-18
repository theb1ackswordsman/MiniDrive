import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { 
  FiPlus, FiHardDrive, FiUsers, FiClock, 
  FiStar, FiTrash2, FiCloud 
} from 'react-icons/fi';
import api from '../services/api';

export default function Sidebar({ onUploadClick }) {
  const location = useLocation();
  const { theme } = useTheme();
  const [storage, setStorage] = useState({ used: 0, limit: 15 * 1024 * 1024 * 1024, percent: 0 });
  
  const formatBytes = (bytes) => {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  useEffect(() => {
    const fetchStorage = async () => {
      try {
        const res = await api.get('/files/storage-stats');
        setStorage(res.data);
      } catch (error) {
        console.error('Failed to fetch storage stats');
      }
    };
    fetchStorage();
    
    // Listen for upload success to refresh storage
    const handleRefresh = () => fetchStorage();
    window.addEventListener('refresh-storage', handleRefresh);
    return () => window.removeEventListener('refresh-storage', handleRefresh);
  }, []);
  
  const navItems = [
    { icon: FiHardDrive, label: 'My Drive', path: '/dashboard' },
    { icon: FiUsers, label: 'Shared with me', path: '/shared' },
    { icon: FiClock, label: 'Recent', path: '/recent' },
    { icon: FiStar, label: 'Starred', path: '/starred' },
    { icon: FiTrash2, label: 'Trash', path: '/trash' },
  ];

  return (
    <aside className={`w-64 ${theme === 'dark' ? 'bg-[#0D011F]/50 border-white/5' : 'bg-gray-50 border-gray-200'} h-[calc(100vh-64px)] fixed left-0 top-16 border-r p-4 flex flex-col z-40 transition-colors duration-300`}>
      {/* New Button */}
      <button 
        onClick={onUploadClick}
        className={`flex items-center gap-3 px-4 py-3 ${theme === 'dark' ? 'bg-white/5 border-white/10 hover:bg-white/10 text-white' : 'bg-white border-gray-200 hover:shadow-md text-gray-700'} border rounded-2xl shadow-sm transition-all mb-6 font-medium group`}
      >
        <FiPlus className="w-6 h-6 text-primary-500 group-hover:scale-110 transition-transform" />
        <span>New</span>
      </button>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                isActive 
                  ? (theme === 'dark' ? 'bg-primary-500/20 text-primary-400' : 'bg-primary-100 text-primary-900')
                  : (theme === 'dark' ? 'text-gray-400 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-100/80')
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? (theme === 'dark' ? 'text-primary-400' : 'text-primary-700') : 'text-gray-500'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Storage Indicator */}
      <div className={`mt-auto px-4 py-4 border-t ${theme === 'dark' ? 'border-white/5' : 'border-gray-200'}`}>
        <div className={`flex items-center gap-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} mb-2`}>
          <FiCloud className="w-4 h-4" />
          <span className="text-xs font-medium">Storage</span>
        </div>
        <div className={`w-full ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-200'} rounded-full h-1.5 mb-2`}>
          <div 
            className="bg-primary-600 h-1.5 rounded-full transition-all duration-500" 
            style={{ width: `${storage.percent}%` }}
          ></div>
        </div>
        <p className="text-[10px] text-gray-500">
          {formatBytes(storage.used)} of {formatBytes(storage.limit)} used
        </p>
        <button className={`mt-3 w-full py-1.5 px-3 text-xs font-semibold border rounded-full transition-colors ${theme === 'dark' ? 'text-primary-400 border-white/10 hover:bg-white/5' : 'text-primary-700 border-gray-300 hover:bg-white'}`}>
          Get more storage
        </button>
      </div>
    </aside>
  );
}
