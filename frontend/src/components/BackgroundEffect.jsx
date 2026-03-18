import React, { useEffect, useState } from 'react';
import { useTheme } from '../hooks/useTheme';

export default function BackgroundEffect({ forceTheme }) {
  const { theme } = useTheme();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  const currentTheme = forceTheme || theme;

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  if (currentTheme === 'light') {
    return (
      <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-white">
        {/* Subtle Light Mode Grid */}
        <div 
          className="absolute inset-x-0 inset-y-[-50%] bg-grid opacity-[0.03]"
          style={{
            transform: `perspective(1000px) rotateX(60deg) translateY(${mousePos.y * 10}px) translateX(${mousePos.x * 10}px)`,
            transition: 'transform 0.2s ease-out'
          }}
        ></div>
        {/* Soft Ambient Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/30 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100/30 blur-[120px] rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden bg-[#060010]">
      {/* Primary Grid Layer */}
      <div 
        className="absolute inset-x-0 inset-y-[-50%] bg-grid opacity-20"
        style={{
          transform: `perspective(1000px) rotateX(60deg) translateY(${mousePos.y * 20}px) translateX(${mousePos.x * 20}px)`,
          transition: 'transform 0.2s ease-out'
        }}
      ></div>

      {/* Floating orbs */}
      <div 
        className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-600/10 blur-[150px] rounded-full animate-pulse-slow"
        style={{
          transform: `translate(${mousePos.x * -50}px, ${mousePos.y * -50}px)`
        }}
      ></div>
      
      <div 
        className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[150px] rounded-full animate-pulse-slow"
        style={{
          transform: `translate(${mousePos.x * 50}px, ${mousePos.y * 50}px)`
        }}
      ></div>

      <div 
        className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-blue-400/5 blur-[120px] rounded-full animate-float"
        style={{
          transform: `translate(${mousePos.x * -30}px, ${mousePos.y * 30}px)`
        }}
      ></div>

      {/* Noise Texture Overlay */}
      <div className="absolute inset-0 bg-noise mix-blend-overlay"></div>

      {/* Radial Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(6,0,16,0.6)_100%)]"></div>
    </div>
  );
}
