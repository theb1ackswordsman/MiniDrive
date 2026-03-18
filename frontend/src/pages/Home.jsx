import { Link, useNavigate } from 'react-router-dom';
import { FiUploadCloud, FiShield, FiShare2, FiZap, FiArrowRight, FiHardDrive } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';
import { useEffect } from 'react';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  return (
    <div className="min-h-screen text-white selection:bg-primary-500/30 overflow-hidden relative">
      {/* Navbar Overlay */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-dark-900/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center rotate-3 group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-primary-500/20">
              <FiUploadCloud className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-black tracking-tight text-white">MiniDrive</span>
          </div>
          <div className="flex items-center gap-8">
            <Link to="/login" className="text-sm font-bold text-gray-400 hover:text-white transition-colors">Login</Link>
            <Link to="/signup" className="px-6 py-2.5 bg-white text-dark-900 rounded-full font-black text-sm hover:bg-primary-500 hover:text-white transition-all scale-100 hover:scale-105 active:scale-95 shadow-xl shadow-white/5">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="pt-40 pb-20 px-6">
          <div className="max-w-5xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-white/10 text-primary-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
              </span>
              Now with Enterprise Admin Controls
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] text-white">
              Storage that <span className="text-gradient">breathes</span> life into assets.
            </h1>
            
            <p className="max-w-xl mx-auto text-gray-400 text-lg md:text-xl font-medium leading-relaxed">
              The next-generation file management platform. Secure, lightning-fast sharing, and comprehensive oversight for elite teams.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <button 
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto px-10 py-5 bg-primary-600 text-white rounded-[20px] font-black text-lg hover:bg-primary-500 transition-all shadow-2xl shadow-primary-600/20 group flex items-center justify-center gap-3"
              >
                Start Storing <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full sm:w-auto px-10 py-5 glass text-white rounded-[20px] font-black text-lg hover:bg-white/5 transition-all border border-white/10"
              >
                Explore Tech
              </button>
            </div>

            {/* Floating Visual Elements */}
            <div className="relative pt-20 group">
              <div className="absolute inset-0 bg-primary-600/20 blur-[100px] rounded-full group-hover:bg-primary-600/30 transition-colors duration-700"></div>
              <div className="relative glass border-white/10 rounded-[40px] p-4 shadow-3xl overflow-hidden animate-float">
                <div className="bg-dark-900/80 rounded-[30px] border border-white/5 aspect-[16/9] flex items-center justify-center overflow-hidden">
                   <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-600/20 to-transparent">
                      <FiHardDrive className="w-24 h-24 text-primary-500/50" />
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-32 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20 space-y-4">
              <h2 className="text-4xl font-black tracking-tight text-white">Engineered for Velocity</h2>
              <p className="text-gray-500 font-medium">Platform-wide capabilities designed for ultimate efficiency.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard 
                icon={<FiZap className="text-amber-400" />}
                title="Instant Deployment"
                description="Upload assets with zero latency. Our pipeline is optimized for high-volume synchronization."
              />
              <FeatureCard 
                icon={<FiShield className="text-primary-500" />}
                title="Sovereign Security"
                description="Granular access controls and real-time request monitoring. Your assets remain under your command."
              />
              <FeatureCard 
                icon={<FiShare2 className="text-purple-500" />}
                title="Social Integration"
                description="Share securely with anyone. Dynamic preview links and seamless collaboration at scale."
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-20 border-t border-white/5 px-6">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/5 rounded-lg border border-white/10">
                <FiUploadCloud className="text-white w-5 h-5" />
              </div>
              <span className="font-black text-white">MiniDrive</span>
            </div>
            <p className="text-gray-500 text-sm font-medium">© 2026 Enterprise File Management. All assets secured.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-xs font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">Security</a>
              <a href="#" className="text-xs font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">Privacy</a>
              <a href="#" className="text-xs font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors">Console</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="group p-10 rounded-[40px] glass border-white/5 hover:border-white/10 transition-all hover:-translate-y-2 duration-300">
      <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center text-2xl mb-8 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-black text-white mb-4">{title}</h3>
      <p className="text-gray-500 leading-relaxed font-medium">{description}</p>
    </div>
  );
}
