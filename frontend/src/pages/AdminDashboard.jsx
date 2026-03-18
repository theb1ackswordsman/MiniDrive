import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  FiUsers, FiFile, FiUpload, FiTrash2, FiActivity, 
  FiDatabase, FiHardDrive, FiClock, FiSearch,
  FiFileText, FiImage, FiShield, FiMoreVertical,
  FiChevronRight, FiAlertTriangle, FiArrowLeft, FiUser, FiInfo
} from 'react-icons/fi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useTheme } from '../hooks/useTheme';

export default function AdminDashboard() {
  const { theme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFiles: 0,
    recentUploads: 0,
    totalStorage: 0,
    pendingRequests: 0,
  });
  const [files, setFiles] = useState([]);
  const [users, setUsers] = useState([]);
  
  // URL-driven state
  const activeTab = searchParams.get('tab') || 'overview';
  const selectedUserId = searchParams.get('userId');
  
  // Derive selectedUser from the users list if available
  const selectedUser = users.find(u => u._id === selectedUserId);
  const [userFiles, setUserFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drillDownLoading, setDrillDownLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Update tabs
  const setActiveTab = (tab) => {
    setSearchParams({ tab });
  };

  const handleSelectUser = (user) => {
    setSearchParams({ tab: 'users', userId: user._id });
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Fetch files for specific user when selected
  useEffect(() => {
    if (selectedUserId) {
      fetchUserSpecificData(selectedUserId);
    } else {
      setUserFiles([]);
    }
  }, [selectedUserId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'overview') {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsers(res.data.users);
      } else if (activeTab === 'files') {
        const res = await api.get('/admin/files');
        setFiles(res.data.files);
      }
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSpecificData = async (userId) => {
    try {
      setDrillDownLoading(true);
      // Fetch user files
      const res = await api.get(`/admin/users/${userId}/files`);
      setUserFiles(res.data.files);
    } catch (error) {
      toast.error('Failed to load user files');
    } finally {
      setDrillDownLoading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Delete this file permanently?')) return;
    try {
      await api.delete(`/admin/files/${fileId}`);
      toast.success('File deleted');
      
      // Update local states
      setFiles(files.filter(f => f._id !== fileId));
      setUserFiles(userFiles.filter(f => f._id !== fileId));
      
      if (selectedUser) {
        setUsers(users.map(u => u._id === selectedUser._id ? { ...u, fileCount: u.fileCount - 1 } : u));
      }
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
      if (selectedUser?._id === userId) {
        setSelectedUser({ ...selectedUser, role: newRole });
      }
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('DELETE USER? This will permanently remove all their files and data.')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      setUsers(users.filter(u => u._id !== userId));
      if (selectedUserId === userId) setSearchParams({ tab: 'users' });
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredItems = () => {
    if (activeTab === 'users') {
      return users.filter(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (activeTab === 'files') {
      return files.filter(f => 
        f.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.owner?.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return [];
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
              <FiShield className="w-5 h-5" />
            </div>
            <span className="text-xs font-black uppercase tracking-[0.2em] text-primary-600">Enterprise Administration</span>
          </div>
          <h1 className={`text-4xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>System Console</h1>
          <p className="text-gray-500 mt-2 max-w-md">Comprehensive oversight for users, assets, and platform integrity.</p>
        </div>
        
        {!selectedUser && (
          <div className={`flex items-center gap-1 ${theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-gray-100/80 border-gray-200/50'} backdrop-blur-md p-1.5 rounded-[20px] transition-all border`}>
            <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Insight" icon={<FiActivity />} theme={theme} />
            <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} label="Directory" icon={<FiUsers />} theme={theme} />
            <TabButton active={activeTab === 'files'} onClick={() => setActiveTab('files')} label="All Assets" icon={<FiFile />} theme={theme} />
          </div>
        )}
      </div>

      {loading && !selectedUser ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-gray-100 border-t-primary-600 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <FiShield className="text-primary-600 w-5 h-5" />
            </div>
          </div>
          <p className="mt-6 text-gray-400 text-sm font-bold uppercase tracking-widest animate-pulse">Establishing secure connection...</p>
        </div>
      ) : (
        <div className="space-y-8">
          {selectedUserId ? (
            <UserDrillDown 
              user={selectedUser} 
              loading={drillDownLoading}
              onBack={() => {
                setSearchParams({ tab: 'users' });
                setSearchTerm('');
              }} 
              files={userFiles}
              onDelete={handleDeleteFile}
              formatBytes={formatBytes}
              onRoleUpdate={handleUpdateRole}
              onDeleteUser={handleDeleteUser}
            />
          ) : (
            <>
              {activeTab === 'overview' && <OverviewTab stats={stats} formatBytes={formatBytes} />}
              {activeTab === 'users' && (
                <UsersTab 
                  users={filteredItems()} 
                  searchTerm={searchTerm} 
                  setSearchTerm={setSearchTerm} 
                  onRoleUpdate={handleUpdateRole}
                  onDeleteUser={handleDeleteUser}
                  formatBytes={formatBytes}
                  onUserClick={handleSelectUser}
                />
              )}
              {activeTab === 'files' && (
                <FilesTab 
                  files={filteredItems()} 
                  searchTerm={searchTerm} 
                  setSearchTerm={setSearchTerm} 
                  onDelete={handleDeleteFile}
                  formatBytes={formatBytes}
                />
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function TabButton({ active, onClick, label, icon, theme }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2.5 px-6 py-3 rounded-[14px] text-xs font-black uppercase tracking-widest transition-all ${
        active 
          ? (theme === 'dark' ? 'bg-white/10 text-white shadow-lg scale-105' : 'bg-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.1)] text-primary-600 scale-105')
          : (theme === 'dark' ? 'text-gray-400 hover:bg-white/10 hover:text-white' : 'text-gray-500 hover:text-gray-700 hover:bg-white/50')
      }`}
    >
      <span className={active ? 'scale-110' : ''}>{icon}</span>
      {label}
    </button>
  );
}

function OverviewTab({ stats, formatBytes }) {
  const { theme } = useTheme();
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<FiUsers />} label="Accounts" value={stats.totalUsers} color="text-blue-600" bg={theme === 'dark' ? 'bg-blue-500/10' : 'bg-blue-50'} />
        <StatCard icon={<FiFile />} label="Managed Files" value={stats.totalFiles} color="text-purple-600" bg={theme === 'dark' ? 'bg-purple-500/10' : 'bg-purple-50'} />
        <StatCard icon={<FiActivity />} label="7D Velocity" value={stats.recentUploads} color="text-green-600" bg={theme === 'dark' ? 'bg-green-500/10' : 'bg-green-50'} subtext="New assets tracking" />
        <StatCard icon={<FiHardDrive />} label="Cloud Storage" value={formatBytes(stats.totalStorage)} color="text-amber-600" bg={theme === 'dark' ? 'bg-amber-500/10' : 'bg-amber-50'} />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-2 ${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100 shadow-sm'} p-10 rounded-[40px] border flex flex-col sm:flex-row items-center justify-between gap-8 group`}>
          <div className="space-y-3">
            <h3 className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>System Integrity</h3>
            <p className="text-gray-500 leading-relaxed font-medium">All core services, database connections, and storage buckets are operating within optimal latency parameters.</p>
            <div className="flex items-center gap-4 pt-2">
              <div className={`flex items-center gap-2 px-4 py-1.5 ${theme === 'dark' ? 'bg-green-500/10 text-green-400' : 'bg-green-50 text-green-700'} rounded-full font-black text-[10px] uppercase tracking-widest`}>
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></div>
                Storage Online
              </div>
              <div className={`flex items-center gap-2 px-4 py-1.5 ${theme === 'dark' ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-700'} rounded-full font-black text-[10px] uppercase tracking-widest`}>
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                API Healthy
              </div>
            </div>
          </div>
          <div className="relative shrink-0">
             <div className={`w-24 h-24 ${theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-100'} rounded-full flex items-center justify-center border transition-transform group-hover:scale-110`}>
                <FiActivity className="w-10 h-10 text-primary-500" />
             </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-primary-600 to-primary-800 p-10 rounded-[40px] text-white shadow-xl shadow-primary-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <FiShield className="w-32 h-32" />
          </div>
          <div className="relative z-10 space-y-6">
            <h3 className="text-xl font-black uppercase tracking-widest text-primary-100">Quick Actions</h3>
            <div className="space-y-4">
              <QuickAction label="View Logs" icon={<FiInfo />} />
              <QuickAction label="Security Audit" icon={<FiShield />} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickAction({ label, icon }) {
  return (
    <button className="w-full flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 border border-white/5 rounded-2xl transition-all group/btn">
      <div className="flex items-center gap-3">
        <span className="text-primary-100">{icon}</span>
        <span className="font-bold text-sm">{label}</span>
      </div>
      <FiChevronRight className="group-hover/btn:translate-x-1 transition-transform" />
    </button>
  );
}

function UsersTab({ users, searchTerm, setSearchTerm, onRoleUpdate, onDeleteUser, formatBytes, onUserClick }) {
  const { theme } = useTheme();
  return (
    <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)]'} rounded-[40px] border overflow-hidden`}>
      <div className={`p-10 border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'} flex flex-col sm:flex-row justify-between items-center gap-8`}>
        <div className="space-y-1">
          <h2 className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>Accounts Directory</h2>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{users.length} Registered entities Found</p>
        </div>
        <div className="relative w-full sm:w-96">
          <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search credentials..."
            className={`w-full pl-14 pr-6 py-4 rounded-[22px] ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:bg-white/10' : 'bg-gray-50/50 border-gray-100 focus:bg-white'} border focus:outline-none focus:ring-4 focus:ring-primary-500/10 text-sm transition-all focus:border-primary-100`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className={`${theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-50/80 text-gray-400'} text-[10px] font-black uppercase tracking-[0.2em] border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'}`}>
              <th className="px-10 py-6">Identity</th>
              <th className="px-10 py-6">Privileges</th>
              <th className="px-10 py-6">Utilization</th>
              <th className="px-10 py-6">Inventory</th>
              <th className="px-10 py-6 text-right">Administrative Actions</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${theme === 'dark' ? 'divide-white/5' : 'divide-gray-50/50'}`}>
            {users.map(user => (
              <tr key={user._id} className={`${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-gray-50/50'} transition-colors group cursor-pointer`} onClick={() => onUserClick(user)}>
                <td className="px-10 py-7">
                  <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-[18px] flex items-center justify-center text-white font-black text-lg bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg shadow-primary-100 ring-4 ${theme === 'dark' ? 'ring-[#1A0B2E]' : 'ring-white'} transition-transform group-hover:scale-110`}>
                      {user.email[0].toUpperCase()}
                    </div>
                    <div>
                      <p className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} leading-tight`}>{user.email}</p>
                      <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                        {(() => {
                          try {
                            return user.createdAt ? `Authorized ${format(new Date(user.createdAt), 'MMM yyyy')}` : 'Authorized Unknown';
                          } catch (e) {
                            return 'Authorized Unknown';
                          }
                        })()}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-7">
                  <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm ${
                    user.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-primary-50 text-primary-700'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-10 py-7">
                  <div className="space-y-2">
                    <p className={`text-xs font-black ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{formatBytes(user.totalStorage)}</p>
                    <div className={`w-28 h-2 ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-100'} rounded-full overflow-hidden`}>
                      <div className="h-full bg-primary-600 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </td>
                <td className="px-10 py-7">
                  <div className="flex items-center gap-2">
                    <FiFile className="text-gray-300 w-4 h-4" />
                    <span className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{user.fileCount} items</span>
                  </div>
                </td>
                <td className="px-10 py-7 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                    <button 
                      onClick={() => onRoleUpdate(user._id, user.role === 'admin' ? 'user' : 'admin')}
                      className={`p-3 ${theme === 'dark' ? 'text-gray-400 hover:text-primary-400 hover:bg-white/5' : 'text-gray-400 hover:text-primary-600 hover:bg-white'} hover:shadow-md rounded-2xl transition-all`}
                      title="Adjust Privileges"
                    >
                      <FiShield className="w-5 h-5" />
                    </button>
                    <button 
                      onClick={() => onDeleteUser(user._id)}
                      className={`p-3 ${theme === 'dark' ? 'text-gray-400 hover:text-red-400 hover:bg-red-500/10' : 'text-gray-400 hover:text-red-600 hover:bg-red-50'} hover:shadow-md rounded-2xl transition-all`}
                      title="Terminate Account"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function FilesTab({ files, searchTerm, setSearchTerm, onDelete, formatBytes }) {
  const { theme } = useTheme();
  return (
    <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100 shadow-sm'} rounded-[40px] border overflow-hidden`}>
      <div className={`p-10 border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'} flex flex-col sm:flex-row justify-between items-center gap-8`}>
        <div className="space-y-1">
          <h2 className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>Cloud Assets</h2>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Global platform file synchronization</p>
        </div>
        <div className="relative w-full sm:w-96">
          <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search all metadata..."
            className={`w-full pl-14 pr-6 py-4 rounded-[22px] ${theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:bg-white/10' : 'bg-gray-50/50 border-gray-100 focus:bg-white'} border focus:outline-none focus:ring-4 focus:ring-primary-500/10 text-sm transition-all focus:border-primary-100`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className={`${theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-50/80 text-gray-400'} text-[10px] font-black uppercase tracking-[0.2em] border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-100'}`}>
              <th className="px-10 py-6">Asset Resource</th>
              <th className="px-10 py-6">Origin Account</th>
              <th className="px-10 py-6">System Parameters</th>
              <th className="px-10 py-6 text-right">Management</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${theme === 'dark' ? 'divide-white/5' : 'divide-gray-50/50'}`}>
            {files.map(file => (
              <tr key={file._id} className={`${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-gray-50/50'} transition-colors group`}>
                <td className="px-10 py-7">
                  <div className="flex items-center gap-5">
                    <div className={`p-4 ${theme === 'dark' ? 'bg-white/5 text-primary-400' : 'bg-gray-50 text-primary-500'} rounded-[22px] group-hover:bg-white group-hover:shadow-md transition-all group-hover:scale-105`}>
                      {file.fileType.includes('pdf') ? <FiFileText className="w-6 h-6" /> : <FiImage className="w-6 h-6" />}
                    </div>
                    <span className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate max-w-[200px] tracking-tight`}>{file.originalName}</span>
                  </div>
                </td>
                <td className="px-10 py-7">
                  <p className={`text-sm font-bold ${theme === 'dark' ? 'text-primary-300 decoration-primary-800' : 'text-gray-500 decoration-primary-200'} italic decoration-2 underline-offset-8 underline`}>{file.owner?.email}</p>
                </td>
                <td className="px-10 py-7">
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{formatBytes(file.size)}</span>
                    <span className="w-1.5 h-1.5 bg-gray-200 rounded-full"></span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {(() => {
                        try {
                          return file.createdAt ? format(new Date(file.createdAt), 'MMM d, yyyy') : 'No date';
                        } catch (e) {
                          return 'Invalid date';
                        }
                      })()}
                    </span>
                  </div>
                </td>
                <td className="px-10 py-7 text-right">
                  <button 
                    onClick={() => onDelete(file._id)}
                    className="p-3 text-gray-300 hover:text-red-600 hover:bg-red-50 hover:shadow-md rounded-2xl transition-all"
                  >
                    <FiTrash2 className="w-6 h-6" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function UserDrillDown({ user, loading, onBack, files, onDelete, formatBytes, onRoleUpdate, onDeleteUser }) {
  const { theme } = useTheme();

  if (!user || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-gray-100 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Loading user details...</p>
        <button onClick={onBack} className="mt-6 text-primary-600 font-bold hover:underline">Go Back</button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <button 
        onClick={onBack}
        className={`flex items-center gap-2.5 px-6 py-3 ${theme === 'dark' ? 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white' : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50'} rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-sm group border`}
      >
        <FiArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Directory
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* User Sidebar Info */}
        <div className="lg:col-span-1 space-y-8">
          <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100 shadow-sm'} p-10 rounded-[40px] border text-center`}>
            <div className={`w-24 h-24 mx-auto mb-6 rounded-[30px] flex items-center justify-center text-white font-black text-3xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-xl shadow-primary-100 ring-8 ${theme === 'dark' ? 'ring-white/5' : 'ring-gray-50'}`}>
              {(user.email?.[0] || 'U').toUpperCase()}
            </div>
            <h2 className={`text-xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} truncate`}>{user.email}</h2>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-2 mb-6">{user.role} Account</p>
            
            <div className={`pt-6 border-t ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'} flex flex-col gap-3`}>
               <button 
                onClick={() => onRoleUpdate(user._id, user.role === 'admin' ? 'user' : 'admin')}
                className={`w-full flex items-center justify-center gap-2 p-4 ${theme === 'dark' ? 'bg-white/5 text-gray-300 hover:bg-white/10' : 'bg-gray-50 text-gray-700 hover:bg-primary-50 hover:text-primary-700'} rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all`}
               >
                 <FiShield /> {user.role === 'admin' ? 'Demote Account' : 'Promote to Admin'}
               </button>
               <button 
                onClick={() => onDeleteUser(user._id)}
                className={`w-full flex items-center justify-center gap-2 p-4 ${theme === 'dark' ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-red-50/50 hover:bg-red-50 text-red-600'} rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all`}
               >
                 <FiTrash2 /> Terminate User
               </button>
            </div>
          </div>

          <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100 shadow-sm'} p-8 rounded-[30px] border space-y-4`}>
             <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Quota usage</span>
                <span className="text-[10px] font-black text-primary-600 uppercase tracking-widest">
                  {Math.min(100, Math.round(((user.totalStorage || 0) / (10 * 1024 * 1024 * 1024)) * 100))}%
                </span>
             </div>
             <div className={`w-full h-3 ${theme === 'dark' ? 'bg-white/10' : 'bg-gray-100'} rounded-full overflow-hidden`}>
                <div 
                  className="h-full bg-primary-600 rounded-full" 
                  style={{ width: `${Math.min(100, Math.round(((user.totalStorage || 0) / (10 * 1024 * 1024 * 1024)) * 100))}%` }}
                ></div>
             </div>
             <p className={`text-xs font-bold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
               {formatBytes(user.totalStorage || 0)} of 10.00 GB used
             </p>
          </div>
        </div>

        {/* User Files List */}
        <div className="lg:col-span-3">
          <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5' : 'bg-white border-gray-100 shadow-sm'} rounded-[40px] border overflow-hidden`}>
             <div className={`p-10 border-b ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'} flex items-center justify-between`}>
                <h3 className={`text-2xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tight`}>User Assets</h3>
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{files.length} ITEMS DEPLOYED</span>
             </div>
             <div className="overflow-y-auto max-h-[600px]">
                <table className="w-full text-left">
                  <thead>
                    <tr className={`${theme === 'dark' ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-400'} text-[10px] font-black uppercase tracking-widest`}>
                      <th className="px-10 py-5">Filename</th>
                      <th className="px-10 py-5 text-right">Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {files.map(file => (
                      <tr key={file._id} className={`${theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-gray-50/50'} transition-colors group`}>
                        <td className="px-10 py-6">
                           <div className="flex items-center gap-4">
                              <div className={`p-3 ${theme === 'dark' ? 'bg-white/5 text-primary-400' : 'bg-gray-50 text-primary-500'} rounded-xl group-hover:bg-white transition-all shadow-sm`}>
                                {file.fileType?.includes('pdf') ? <FiFileText /> : <FiImage />}
                              </div>
                              <div>
                                <p className={`text-sm font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} leading-tight`}>{file.originalName}</p>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                                  {formatBytes(file.size)} • {(() => {
                                    try {
                                      return file.createdAt ? format(new Date(file.createdAt), 'MMM d, yyyy') : 'No date';
                                    } catch (e) {
                                      return 'Invalid date';
                                    }
                                  })()}
                                </p>
                              </div>
                           </div>
                        </td>
                        <td className="px-10 py-6 text-right">
                          <button 
                            onClick={() => onDelete(file._id)}
                            className="p-2.5 text-gray-300 hover:text-red-600 hover:bg-white rounded-xl transition-all hover:shadow-md"
                          >
                            <FiTrash2 className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {files.length === 0 && (
                      <tr>
                        <td colSpan="2" className="px-10 py-20 text-center text-gray-400 font-bold uppercase tracking-widest text-xs">No assets uploaded by this user</td>
                      </tr>
                    )}
                  </tbody>
                </table>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color, bg, subtext }) {
  const { theme } = useTheme();
  return (
    <div className={`${theme === 'dark' ? 'bg-[#1A0B2E] border-white/5 hover:bg-white/5' : 'bg-white border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)]'} p-10 rounded-[44px] border transition-all group relative overflow-hidden`}>
      <div className={`w-16 h-16 rounded-[24px] ${bg} ${color} flex items-center justify-center text-3xl group-hover:scale-110 transition-transform mb-8 ${theme === 'dark' ? 'ring-8 ring-white/5' : 'ring-8 ring-gray-50'}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2">{label}</p>
        <p className={`text-4xl font-black ${theme === 'dark' ? 'text-white' : 'text-gray-900'} tracking-tighter`}>{value}</p>
        {subtext && <p className={`text-[11px] text-gray-400 mt-4 font-bold border-t ${theme === 'dark' ? 'border-white/5' : 'border-gray-50'} pt-4 group-hover:text-primary-500 transition-colors uppercase tracking-widest`}>{subtext}</p>}
      </div>
    </div>
  );
}


