// components/Header.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout, getDisplayName, getRoleInArabic } = useAuth();

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleProfileClick = () => {
    setIsMenuOpen(false);
    navigate('/profile');
  };

  const handleLogout = () => {
    setIsMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 py-3 px-4 md:px-6">
      <div className="flex items-center justify-between">
        {/* Right side - Page title or breadcrumbs can go here */}
        <div className="flex items-center">
          <h1 className="text-xl font-semibold text-gray-800">
            مرحباً بك في نظام التوصيل
          </h1>
        </div>

        {/* Left side - User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center space-x-3 space-x-reverse focus:outline-none"
          >
            {/* User Avatar */}
            <div className="flex items-center">
              <div className="w-10 h-10 rounded-full bg-[#e51b20] flex items-center justify-center text-white font-bold text-lg">
                {user?.name?.charAt(0) || 'م'}
              </div>
              
              {/* User Info - Hidden on mobile */}
              <div className="mr-3 hidden md:block text-right">
                <p className="text-sm font-medium text-gray-700">{getDisplayName()}</p>
                <p className="text-xs text-gray-500">{getRoleInArabic()}</p>
              </div>
              
              {/* Dropdown Arrow */}
              <svg 
                className={`w-5 h-5 mr-1 text-gray-400 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          {/* Dropdown Menu */}
          {isMenuOpen && (
            <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              {/* User info in menu - Mobile only */}
              <div className="md:hidden px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-700">{getDisplayName()}</p>
                <p className="text-xs text-gray-500 mt-1">{getRoleInArabic()}</p>
              </div>

              {/* Menu Items */}
              <button
                onClick={handleProfileClick}
                className="w-full text-right px-4 py-3 hover:bg-gray-50 transition-colors duration-150 flex items-center space-x-3 space-x-reverse"
              >
                <svg className="w-5 h-5 text-gray-500 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm text-gray-700">الملف الشخصي</span>
              </button>

              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate('/');
                }}
                className="w-full text-right px-4 py-3 hover:bg-gray-50 transition-colors duration-150 flex items-center space-x-3 space-x-reverse"
              >
                <svg className="w-5 h-5 text-gray-500 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span className="text-sm text-gray-700">مهام التوصيل</span>
              </button>

              <div className="border-t border-gray-100 my-1"></div>

              <button
                onClick={handleLogout}
                className="w-full text-right px-4 py-3 hover:bg-red-50 transition-colors duration-150 flex items-center space-x-3 space-x-reverse"
              >
                <svg className="w-5 h-5 text-red-500 ml-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="text-sm text-red-600">تسجيل الخروج</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}