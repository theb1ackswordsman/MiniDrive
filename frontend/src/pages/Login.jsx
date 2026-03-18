import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FiMail, FiLock, FiUploadCloud, FiArrowRight } from 'react-icons/fi';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const result = await login(email, password);
    
    setIsSubmitting(false);
    
    if (result.success) {
      if (result.user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        const from = location.state?.from?.pathname || '/dashboard';
        navigate(from, { replace: true });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-3 bg-primary-600 rounded-2xl rotate-3 group-hover:rotate-12 transition-transform shadow-xl shadow-primary-500/20">
              <FiUploadCloud className="h-8 w-8 text-white" />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">MiniDrive</span>
          </Link>
        </div>
        <h2 className="mt-8 text-center text-4xl font-black text-white tracking-tight">
          Welcome <span className="text-gradient">back</span>
        </h2>
        <p className="mt-3 text-center text-sm text-gray-500 font-medium">
          Access your secure cloud workstation.
        </p>
      </div>

      <div className="mt-10 relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass border-white/5 py-10 px-6 shadow-2xl sm:rounded-[40px] sm:px-12">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="email" className="block text-xs font-black uppercase tracking-widest text-gray-400 ml-1">
                Identity / Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiMail className="h-5 w-5 text-gray-500 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-14 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500/50 transition-all font-medium"
                  placeholder="name@domain.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label htmlFor="password" className="block text-xs font-black uppercase tracking-widest text-gray-400">
                  Secret Key
                </label>
                <a href="#" className="text-[10px] font-black uppercase tracking-widest text-primary-500 hover:text-primary-400 transition-colors">Recover?</a>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-gray-500 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-14 pr-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white text-sm placeholder:text-gray-600 focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500/50 transition-all font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl font-black text-sm transition-all shadow-xl shadow-primary-600/20 active:scale-[0.98] disabled:opacity-50 group"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Authorize Console <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-gray-500 font-medium">
              New to the platform?{' '}
              <Link to="/signup" className="text-white font-black hover:text-primary-400 transition-colors ml-1">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
