"use client";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 text-center" dir="rtl">
      <div className="max-w-lg">
        {/* Error Number */}
        <h1 className="text-9xl font-bold text-gray-200">404</h1>
        
        {/* Content */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">الصفحة غير موجودة</h2>
          <p className="text-gray-600 mb-8">
            عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها.
          </p>
          
          {/* Button */}
          <Link
            to="/"
            className="inline-flex items-center px-6 py-3 bg-[#e51b20] text-white font-medium rounded-lg hover:bg-[#c4161a] transition-colors duration-200"
          >
            <svg className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            العودة للصفحة الرئيسية
          </Link>
        </div>
        
        {/* Logo */}
        <div className="mt-12">
          <Link to="/">
            <img
              src="https://mypet-eg.com/wp-content/uploads/2025/04/cropped-my-pet-logo-main.png"
              alt="My Pet"
              className="h-10 w-auto mx-auto opacity-70"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "https://via.placeholder.com/150x50?text=My+Pet";
              }}
            />
          </Link>
        </div>
      </div>
    </div>
  );
}