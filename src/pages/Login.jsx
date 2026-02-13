"use client";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  // Check if user is already logged in
  useEffect(() => {
    const checkAuthStatus = () => {
      // If using AuthContext
      if (isAuthenticated) {
        navigate("/", { replace: true });
        return;
      }
      
      // Fallback check for localStorage/sessionStorage
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const user = localStorage.getItem("user") || sessionStorage.getItem("user");
      
      if (token && user) {
        const userData = JSON.parse(user);
        // Check if user is delivery
        if (userData.role === 'delivery') {
          navigate("/", { replace: true });
        } else {
          // Clear storage if not delivery
          localStorage.clear();
          sessionStorage.clear();
          setError("هذه الصفحة مخصصة لموظفي التوصيل فقط");
        }
      }
      
      setCheckingAuth(false);
    };
    
    checkAuthStatus();
  }, [navigate, isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      
      if (!response.ok) {
        throw new Error("فشل في تسجيل الدخول");
      }

      const result = await response.json();
      
      if (result.message === "Login successful" && result.token) {
        // Check if user role is delivery
        if (result.user.role !== 'delivery') {
          setError("هذه الصفحة مخصصة لموظفي التوصيل فقط. لا يمكنك الدخول بحساب غير مخول.");
          setIsLoading(false);
          return;
        }
        
        login(result.user, result.token);
        navigate("/delivery");
      } else {
        setError(result.message || "حدث خطأ أثناء تسجيل الدخول");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "فشل في تسجيل الدخول. يرجى التحقق من بيانات الاعتماد");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4" dir="rtl">
      <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-xl p-8 relative">
        {/* Logo Section */}
        <div className="text-center">
          <div className="mx-auto rounded-2xl flex items-center justify-center">
            <img src="https://mypet-eg.com/wp-content/uploads/2025/04/cropped-my-pet-logo-main.png" alt="Logo" className="w-40" />
          </div>
          {/* Delivery Header */}
          <div className="mt-4">
            <h2 className="text-2xl font-bold text-gray-900">بوابة موظفي التوصيل</h2>
            <p className="mt-2 text-sm text-gray-600">
              قم بتسجيل الدخول للوصول إلى مهام التوصيل الخاصة بك
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <svg className="h-5 w-5 text-red-400 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e51b20] focus:border-[#e51b20] transition-colors duration-200 pr-10"
                  placeholder="أدخل بريدك الإلكتروني"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#e51b20] focus:border-[#e51b20] transition-colors duration-200 pr-10"
                  placeholder="أدخل كلمة المرور"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#e51b20] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#c4161a] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#e51b20] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -mr-1 ml-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                جاري التسجيل...
              </>
            ) : (
              "تسجيل الدخول"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}