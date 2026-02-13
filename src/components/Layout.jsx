// Layout.jsx
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  
  const hideLayoutPages = [
    '/branches/1/order',
    '/branches/2/order',
    '/create',
    '/settings',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/404',
    '/500',
    '/403',
    '*'
  ];
  
  // Check if current path should hide layout
  const shouldHideLayout = hideLayoutPages.includes(location.pathname);
  
  // Determine if we should show header
  const shouldShowLayout = !shouldHideLayout && isAuthenticated;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir="rtl">
      {/* Header (only for logged-in users on non-auth pages) */}
      {shouldShowLayout && <Header />}
      
      {/* Main Content */}
      <main className={`flex-1 ${shouldShowLayout ? 'p-4 md:p-6' : 'p-0'}`}>
        <Outlet />
      </main>
    </div>
  );
}