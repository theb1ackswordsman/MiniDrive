import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { 
  FiHardDrive, FiLogOut, FiShield, 
  FiUser, FiSearch, FiSettings, FiHelpCircle, FiBell,
  FiSun, FiMoon
} from 'react-icons/fi';
import { useState, useEffect } from 'react';
import api from '../services/api';
import NotificationList from './NotificationList';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications');
      const unread = res.data.notifications.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={`${theme === 'dark' ? 'bg-[#0D011F]/80 border-white/5' : 'bg-white border-gray-200'} backdrop-blur-xl border-b fixed w-full z-50 top-0 left-0 h-16 transition-colors duration-300`}>
      <div className="h-full px-4 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center min-w-[240px]">
          <Link to="/" className="flex items-center gap-3 group">
            <div className={`p-2.5 ${theme === 'dark' ? 'bg-primary-900/40' : 'bg-primary-100'} rounded-xl group-hover:bg-primary-200 transition-colors`}>
              <FiHardDrive className={`h-6 w-6 ${theme === 'dark' ? 'text-primary-400' : 'text-primary-600'}`} />
            </div>
            <span className={`font-semibold text-[22px] tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>
              Mini <span className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} font-normal`}>Drive</span>
            </span>
          </Link>
        </div>

        {/* Search Bar */}
        <div className={`flex-1 max-w-2xl ${theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-gray-100 border-transparent'} rounded-full h-12 flex items-center px-4 group focus-within:bg-white/10 focus-within:shadow-md transition-all border focus-within:border-primary-500/50`}>
          <FiSearch className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'} w-5 h-5 mr-3`} />
          <input 
            type="text" 
            placeholder="Search in Drive"
            className={`bg-transparent border-none outline-none w-full ${theme === 'dark' ? 'text-white' : 'text-gray-700'} placeholder-gray-500`}
            onChange={(e) => {
              window.dispatchEvent(new CustomEvent('search-drive', { detail: e.target.value }));
            }}
          />
        </div>

        {/* Action Icons & Profile */}
        <div className="flex items-center gap-2 min-w-[200px] justify-end">
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className={`p-2.5 rounded-full transition-colors ${theme === 'dark' ? 'text-yellow-400 hover:bg-white/10' : 'text-gray-500 hover:bg-gray-100'}`}
            title={theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          >
            {theme === 'dark' ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
          </button>

          <button className={`p-2.5 ${theme === 'dark' ? 'text-gray-400 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-100'} rounded-full transition-colors hidden md:block`}>
            <FiHelpCircle className="w-5 h-5" />
          </button>
          
          {user && (
            <div className="relative mr-2">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`p-2.5 rounded-full transition-all relative ${showNotifications ? 'bg-primary-500/10 text-primary-400' : theme === 'dark' ? 'text-gray-400 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                <FiBell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#0D011F]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <NotificationList onClose={() => {
                  setShowNotifications(false);
                  fetchUnreadCount();
                }} />
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${theme === 'dark' ? 'text-purple-300 bg-purple-900/40 hover:bg-purple-900/60' : 'text-purple-700 bg-purple-50 hover:bg-purple-100'}`}
                >
                  <FiShield className="w-4 h-4" />
                  <span className="hidden lg:inline">Admin</span>
                </Link>
              )}

              <div className="relative group">
                <button className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-medium border-4 border-primary-500/10 hover:border-primary-500/20 transition-all">
                  {user.email.charAt(0).toUpperCase()}
                </button>
                
                <div className="absolute right-0 top-full pt-2 hidden group-hover:block w-48 transition-all duration-200">
                  <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100'} rounded-xl shadow-xl border p-2`}>
                    <div className={`px-3 py-2 border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'} mb-1`}>
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-700'}`}>{user.email}</p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      <FiLogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className={`${theme === 'dark' ? 'text-gray-300 hover:bg-white/5' : 'text-gray-600 hover:bg-gray-100'} font-medium text-sm px-4 py-2 rounded-lg transition-colors`}
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="bg-primary-600 hover:bg-primary-700 text-white font-medium text-sm px-4 py-2 rounded-lg shadow-sm transition-all hover:shadow"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
