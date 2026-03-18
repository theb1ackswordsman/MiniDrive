import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FiMail, FiLock, FiUploadCloud, FiCheckCircle, FiArrowRight, FiUser } from 'react-icons/fi';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const result = await signup(email, password, confirmPassword);
    
    setIsSubmitting(false);
    
    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center mb-6">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-3 bg-primary-600 rounded-2xl -rotate-3 group-hover:rotate-0 transition-transform shadow-xl shadow-primary-500/20">
              <FiUploadCloud className="h-8 w-8 text-white" />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">MiniDrive</span>
          </Link>
        </div>
        <h2 className="text-4xl font-black text-white tracking-tight">
          Join the <span className="text-gradient">future</span>
        </h2>
        <p className="mt-3 text-sm text-gray-500 font-medium">
          Deploy your assets to the world's most elegant cloud.
        </p>
      </div>

      <div className="mt-10 relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="glass border-white/5 py-10 px-6 shadow-2xl sm:rounded-[40px] sm:px-12">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                Account Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiMail className="h-4.5 w-4.5 text-gray-600 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-14 pr-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white text-sm placeholder:text-gray-700 focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500/50 transition-all font-medium"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                Secure Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiLock className="h-4.5 w-4.5 text-gray-600 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-14 pr-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white text-sm placeholder:text-gray-700 focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500/50 transition-all font-medium"
                  placeholder="Minimum 6 characters"
                />
              </div>
            </div>

            <div className="space-y-1.5 pb-2">
              <label htmlFor="confirmPassword" className="block text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                Verify Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiCheckCircle className="h-4.5 w-4.5 text-gray-600 group-focus-within:text-primary-500 transition-colors" />
                </div>
                <input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="block w-full pl-14 pr-6 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-white text-sm placeholder:text-gray-700 focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500/50 transition-all font-medium"
                  placeholder="Repeat your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-3 py-4 bg-white text-dark-900 hover:bg-primary-500 hover:text-white rounded-2xl font-black text-sm transition-all shadow-xl shadow-white/5 active:scale-[0.98] disabled:opacity-50 group"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-dark-900/10 border-t-dark-900 rounded-full animate-spin" />
              ) : (
                <>Initialize Workspace <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-gray-500 font-medium">
              Already integrated?{' '}
              <Link to="/login" className="text-white font-black hover:text-primary-400 transition-colors ml-1">
                Login Console
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
