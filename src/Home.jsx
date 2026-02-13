// pages/Home.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { 
  Truck,
  Package,
  Clock,
  CheckCircle,
  MapPin,
  Phone,
  User,
  LogOut,
  Calendar,
  DollarSign,
  XCircle,
  AlertCircle,
  RefreshCw,
  Eye
} from 'lucide-react';

export default function Home() {
  const [assignedDeliveries, setAssignedDeliveries] = useState([]);
  const [pendingDeliveries, setPendingDeliveries] = useState([]);
  const [completedDeliveries, setCompletedDeliveries] = useState([]);
  const [activeAttendance, setActiveAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('assigned');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState({
    assigned: 0,
    pending: 0,
    completed: 0,
    on_the_way: 0,
    picked_up: 0
  });

  const navigate = useNavigate();
  const { user, token, getDisplayName } = useAuth();

  // Fetch deliveries on component mount
  useEffect(() => {
    if (user?.user_id) {
      fetchAllDeliveries();
      checkAttendanceStatus();
    }
  }, [user]);

  // Handle window resize for responsive adjustments
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Check if user has active attendance session
  const checkAttendanceStatus = async () => {
    try {
      const response = await fetch(`http://localhost:3000/api/attendance/today?user_id=${user?.user_id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const active = data.attendance?.find(a => a.clock_in && !a.clock_out);
        setActiveAttendance(active || null);
      }
    } catch (error) {
      console.error('Error checking attendance:', error);
    }
  };

  // Fetch all deliveries and categorize them
  const fetchAllDeliveries = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch deliveries assigned to current user (all statuses)
      const assignedResponse = await fetch(
        `http://localhost:3000/api/deliveries?delivery_user_id=${user?.user_id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      // Fetch all pending deliveries (unassigned)
      const pendingResponse = await fetch(
        `http://localhost:3000/api/deliveries?status_id=1`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (assignedResponse.ok) {
        const assignedData = await assignedResponse.json();
        
        const allDeliveries = assignedData.deliveries || [];
        
        // Separate completed from in-progress
        const completed = allDeliveries.filter(d => 
          d.status_name?.toLowerCase().includes('delivered') || 
          d.status_name?.toLowerCase().includes('cancelled') ||
          d.status_name?.toLowerCase().includes('failed')
        );
        
        const inProgress = allDeliveries.filter(d => 
          !d.status_name?.toLowerCase().includes('delivered') && 
          !d.status_name?.toLowerCase().includes('cancelled') &&
          !d.status_name?.toLowerCase().includes('failed')
        );

        setAssignedDeliveries(inProgress);
        setCompletedDeliveries(completed);

        // Calculate stats for assigned deliveries
        const onTheWay = inProgress.filter(d => 
          d.status_name?.toLowerCase().includes('on_the_way')
        ).length;
        
        const pickedUp = inProgress.filter(d => 
          d.status_name?.toLowerCase().includes('picked_up')
        ).length;
        
        const assigned = inProgress.filter(d => 
          d.status_name?.toLowerCase().includes('assigned')
        ).length;

        setStats(prev => ({
          ...prev,
          assigned,
          on_the_way: onTheWay,
          picked_up: pickedUp,
          completed: completed.length
        }));
      }

      // Get pending deliveries (unassigned)
      if (pendingResponse.ok) {
        const pendingData = await pendingResponse.json();
        
        // Filter to only show unassigned deliveries
        const unassigned = (pendingData.deliveries || []).filter(d => !d.delivery_user_id);
        setPendingDeliveries(unassigned);
        
        setStats(prev => ({
          ...prev,
          pending: unassigned.length
        }));
      }
      
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      setError('فشل في تحميل بيانات التوصيل');
    } finally {
      setLoading(false);
    }
  };

  // Handle clock in
  const handleClockIn = async () => {
    setAttendanceLoading(true);
    setError('');
    setSuccess('');

    try {
      const branchId = 1; // Default branch

      const response = await fetch('http://localhost:3000/api/attendance/clock-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user?.user_id,
          branch_id: branchId
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('تم تسجيل الحضور بنجاح');
        setActiveAttendance(data.attendance);
      } else {
        setError(data.message || 'حدث خطأ أثناء تسجيل الحضور');
      }
    } catch (error) {
      console.error('Clock in error:', error);
      setError('فشل في الاتصال بالخادم');
    } finally {
      setAttendanceLoading(false);
    }
  };

  // Handle clock out
  const handleClockOut = async () => {
    if (!activeAttendance) return;

    setAttendanceLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`http://localhost:3000/api/attendance/clock-out/${activeAttendance.attendance_id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user?.user_id
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(`تم تسجيل الانصراف بنجاح. ساعات العمل: ${data.hours_worked} ساعة`);
        setActiveAttendance(null);
      } else {
        setError(data.message || 'حدث خطأ أثناء تسجيل الانصراف');
      }
    } catch (error) {
      console.error('Clock out error:', error);
      setError('فشل في الاتصال بالخادم');
    } finally {
      setAttendanceLoading(false);
    }
  };

  // Navigate to order details (using order_id instead of delivery_id)
  const viewOrderDetails = (orderId) => {
    navigate(`/order/${orderId}`);
  };

  // Get status badge color
  const getStatusBadge = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower.includes('delivered')) return 'bg-green-100 text-green-600';
    if (statusLower.includes('on_the_way')) return 'bg-blue-100 text-blue-600';
    if (statusLower.includes('picked_up')) return 'bg-purple-100 text-purple-600';
    if (statusLower.includes('assigned')) return 'bg-indigo-100 text-indigo-600';
    if (statusLower.includes('pending')) return 'bg-yellow-100 text-yellow-600';
    if (statusLower.includes('cancelled')) return 'bg-red-100 text-red-600';
    if (statusLower.includes('failed')) return 'bg-red-100 text-red-600';
    return 'bg-gray-100 text-gray-600';
  };

  // Get status in Arabic
  const getStatusInArabic = (status) => {
    const statusLower = status?.toLowerCase() || '';
    if (statusLower.includes('delivered')) return 'تم التوصيل';
    if (statusLower.includes('on_the_way')) return 'في الطريق';
    if (statusLower.includes('picked_up')) return 'تم الاستلام';
    if (statusLower.includes('assigned')) return 'تم التعيين';
    if (statusLower.includes('pending')) return 'قيد الانتظار';
    if (statusLower.includes('cancelled')) return 'ملغي';
    if (statusLower.includes('failed')) return 'فشل التوصيل';
    return status || 'غير معروف';
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  // Mobile stats card component
  const StatsCard = ({ title, value, subtext, icon: Icon, color, bgColor }) => (
    <div className="bg-white rounded-xl p-3 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-gray-500 text-xs truncate">{title}</p>
          <h3 className="text-lg font-bold truncate" style={{ color }}>{value}</h3>
          <p className="text-xs truncate" style={{ color }}>{subtext}</p>
        </div>
        <div className={`${bgColor} p-2 rounded-lg flex-shrink-0`}>
          <Icon className="w-4 h-4" style={{ color }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Main Content */}
      <div className="flex-1 p-3 sm:p-4 md:p-6">
        {/* Header */}
        <div className="mb-4 md:mb-6">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 mb-1 break-words">
            مرحباً بعودتك، {getDisplayName()} 👋
          </h1>
          <p className="text-sm sm:text-base text-gray-600">مهام التوصيل الخاصة بك</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-100 rounded-xl p-3 sm:p-4">
            <p className="text-red-600 text-xs sm:text-sm">{error}</p>
          </div>
        )}
        
        {success && (
          <div className="mb-4 bg-green-50 border border-green-100 rounded-xl p-3 sm:p-4">
            <p className="text-green-600 text-xs sm:text-sm">{success}</p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4 mb-4 md:mb-6">
          <StatsCard
            title="مهامي الحالية"
            value={stats.assigned + stats.on_the_way + stats.picked_up}
            subtext="في انتظار التسليم"
            icon={Truck}
            color="#4f46e5"
            bgColor="bg-indigo-50"
          />
          
          
          <StatsCard
            title="طلبات متاحة"
            value={stats.pending}
            subtext="بانتظار مندوب"
            icon={Clock}
            color="#eab308"
            bgColor="bg-yellow-50"
          />
          
          <StatsCard
            title="مكتملة"
            value={stats.completed}
            subtext="تم التوصيل"
            icon={CheckCircle}
            color="#22c55e"
            bgColor="bg-green-50"
          />
        </div>

        {/* Attendance Section - Responsive */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-6 shadow-sm border border-gray-100 mb-4 md:mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-start sm:items-center w-full sm:w-auto">
              <div className="bg-blue-50 p-2 sm:p-3 rounded-lg sm:rounded-xl ml-2 sm:ml-3 flex-shrink-0">
                <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">تسجيل الحضور</h2>
                <p className="text-xs sm:text-sm text-gray-500 break-words">
                  {activeAttendance 
                    ? `تم تسجيل الحضور في ${new Date(activeAttendance.clock_in).toLocaleTimeString('ar-EG')}`
                    : 'لم يتم تسجيل الحضور اليوم'}
                </p>
              </div>
            </div>
            
            <div className="w-full sm:w-auto">
              {!activeAttendance ? (
                <button
                  onClick={handleClockIn}
                  disabled={attendanceLoading}
                  className="w-full sm:w-auto px-3 sm:px-4 md:px-6 py-2 bg-gradient-to-br from-green-600 to-green-700 text-white rounded-lg sm:rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2 space-x-reverse shadow-sm text-sm"
                >
                  {attendanceLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري...</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-4 h-4 ml-1 sm:ml-2" />
                      <span>تسجيل حضور</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleClockOut}
                  disabled={attendanceLoading}
                  className="w-full sm:w-auto px-3 sm:px-4 md:px-6 py-2 bg-gradient-to-br from-red-600 to-red-700 text-white rounded-lg sm:rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2 space-x-reverse shadow-sm text-sm"
                >
                  {attendanceLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4 ml-1 sm:ml-2" />
                      <span>تسجيل انصراف</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs - Mobile Optimized */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm border border-gray-100">
          {/* Mobile Tab Selector */}
          <div className="sm:hidden p-3 border-b border-gray-100">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#e51b20]"
            >
              <option value="assigned">مهامي الحالية ({assignedDeliveries.length})</option>
              <option value="pending">طلبات متاحة ({pendingDeliveries.length})</option>
              <option value="completed">مكتملة ({completedDeliveries.length})</option>
            </select>
          </div>

          {/* Desktop Tabs */}
          <div className="hidden sm:block border-b border-gray-100">
            <div className="flex">
              <button
                onClick={() => setActiveTab('assigned')}
                className={`flex-1 md:flex-none px-4 md:px-6 py-3 md:py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'assigned'
                    ? 'border-[#e51b20] text-[#e51b20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center justify-center space-x-2 space-x-reverse">
                  <Truck className="w-4 h-4" />
                  <span>مهامي الحالية</span>
                  {assignedDeliveries.length > 0 && (
                    <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full text-xs mr-1">
                      {assignedDeliveries.length}
                    </span>
                  )}
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab('pending')}
                className={`flex-1 md:flex-none px-4 md:px-6 py-3 md:py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'pending'
                    ? 'border-[#e51b20] text-[#e51b20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center justify-center space-x-2 space-x-reverse">
                  <Clock className="w-4 h-4" />
                  <span>طلبات متاحة</span>
                  {pendingDeliveries.length > 0 && (
                    <span className="bg-yellow-100 text-yellow-600 px-2 py-0.5 rounded-full text-xs mr-1">
                      {pendingDeliveries.length}
                    </span>
                  )}
                </div>
              </button>
              
              <button
                onClick={() => setActiveTab('completed')}
                className={`flex-1 md:flex-none px-4 md:px-6 py-3 md:py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === 'completed'
                    ? 'border-[#e51b20] text-[#e51b20]'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <div className="flex items-center justify-center space-x-2 space-x-reverse">
                  <CheckCircle className="w-4 h-4" />
                  <span>مكتملة</span>
                  {completedDeliveries.length > 0 && (
                    <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs mr-1">
                      {completedDeliveries.length}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Tab Content - Mobile Optimized */}
          <div className="p-3 sm:p-4 md:p-6">
            {loading ? (
              <div className="py-8 sm:py-12 text-center">
                <RefreshCw className="w-8 h-8 text-gray-300 animate-spin mx-auto mb-3" />
                <p className="text-sm sm:text-base text-gray-500">جاري التحميل...</p>
              </div>
            ) : (
              <>
                {/* Assigned Deliveries Tab */}
                {activeTab === 'assigned' && (
                  <div>
                    {assignedDeliveries.length === 0 ? (
                      <div className="py-8 sm:py-12 text-center">
                        <Truck className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                        <p className="text-sm sm:text-base text-gray-500 mb-3">لا توجد مهام توصيل حالية</p>
                        <button
                          onClick={() => setActiveTab('pending')}
                          className="px-3 sm:px-4 py-2 bg-[#e51b20] text-white rounded-lg sm:rounded-xl hover:bg-[#c4161a] transition-colors text-xs sm:text-sm"
                        >
                          استعرض الطلبات المتاحة
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 sm:space-y-4">
                        {assignedDeliveries.map((delivery) => (
                          <div key={delivery.delivery_id} className="border border-gray-100 rounded-lg sm:rounded-xl p-3 sm:p-4 hover:shadow-md transition-shadow">
                            <div className="flex flex-col gap-3">
                              {/* Header */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs sm:text-sm font-medium text-gray-900">طلب #{delivery.order_id}</span>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadge(delivery.status_name)}`}>
                                  {getStatusInArabic(delivery.status_name)}
                                </span>
                              </div>
                              
                              {/* Details Grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <User className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">العميل</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.customer_name || 'عميل'}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <Phone className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">رقم الهاتف</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 ltr truncate" dir="ltr">{delivery.customer_phone}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">الإجمالي</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.order_total} ج.م</p>
                                  </div>
                                </div>
                              </div>
                              
                              {/* Footer */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-400">
                                  <Clock className="w-3 h-3" />
                                  <span className="truncate">آخر تحديث: {formatDate(delivery.updated_at)}</span>
                                </div>
                                
                                <button
                                  onClick={() => viewOrderDetails(delivery.order_id)}
                                  className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-[#e51b20] text-white rounded-lg hover:bg-[#c4161a] transition-all duration-200 text-xs sm:text-sm font-medium flex items-center justify-center space-x-2 space-x-reverse"
                                >
                                  <Eye className="w-4 h-4 ml-1" />
                                  <span>عرض تفاصيل الطلب</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Pending Deliveries Tab */}
                {activeTab === 'pending' && (
                  <div>
                    {pendingDeliveries.length === 0 ? (
                      <div className="py-8 sm:py-12 text-center">
                        <Clock className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                        <p className="text-sm sm:text-base text-gray-500">لا توجد طلبات توصيل متاحة</p>
                      </div>
                    ) : (
                      <div className="space-y-3 sm:space-y-4">
                        {pendingDeliveries.map((delivery) => (
                          <div key={delivery.delivery_id} className="border border-gray-100 rounded-lg sm:rounded-xl p-3 sm:p-4 hover:shadow-md transition-shadow">
                            <div className="flex flex-col gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs sm:text-sm font-medium text-gray-900">طلب #{delivery.order_id}</span>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadge(delivery.status_name)}`}>
                                  {getStatusInArabic(delivery.status_name)}
                                </span>
                              </div>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">الفرع</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.branch_name || 'غير محدد'}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">الإجمالي</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.order_total} ج.م</p>
                                  </div>
                                </div>

                                {delivery.customer_name && (
                                  <div className="flex items-center space-x-2 space-x-reverse">
                                    <User className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-xs text-gray-500">العميل</p>
                                      <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.customer_name}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                              
                              <button
                                onClick={() => viewOrderDetails(delivery.order_id)}
                                className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-[#e51b20] text-white rounded-lg hover:bg-[#c4161a] transition-all duration-200 text-xs sm:text-sm font-medium flex items-center justify-center space-x-2 space-x-reverse"
                              >
                                <Eye className="w-4 h-4 ml-1" />
                                <span>عرض تفاصيل الطلب</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Completed Deliveries Tab */}
                {activeTab === 'completed' && (
                  <div>
                    {completedDeliveries.length === 0 ? (
                      <div className="py-8 sm:py-12 text-center">
                        <CheckCircle className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 mx-auto mb-3 sm:mb-4" />
                        <p className="text-sm sm:text-base text-gray-500">لا توجد مهام مكتملة</p>
                      </div>
                    ) : (
                      <div className="space-y-3 sm:space-y-4">
                        {completedDeliveries.map((delivery) => (
                          <div key={delivery.delivery_id} className="border border-gray-100 rounded-lg sm:rounded-xl p-3 sm:p-4 hover:shadow-md transition-shadow">
                            <div className="flex flex-col gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs sm:text-sm font-medium text-gray-900">طلب #{delivery.order_id}</span>
                                <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusBadge(delivery.status_name)}`}>
                                  {getStatusInArabic(delivery.status_name)}
                                </span>
                              </div>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <User className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">العميل</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.customer_name || 'عميل'}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center space-x-2 space-x-reverse">
                                  <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs text-gray-500">الإجمالي</p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{delivery.order_total} ج.م</p>
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center space-x-2 space-x-reverse text-xs text-gray-400">
                                  <Clock className="w-3 h-3" />
                                  <span className="truncate">تم التوصيل: {formatDate(delivery.updated_at)}</span>
                                </div>
                                
                                <button
                                  onClick={() => viewOrderDetails(delivery.order_id)}
                                  className="w-full sm:w-auto px-3 sm:px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 text-xs sm:text-sm font-medium flex items-center justify-center space-x-2 space-x-reverse"
                                >
                                  <Eye className="w-4 h-4 ml-1" />
                                  <span>عرض تفاصيل الطلب</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Refresh Button - Mobile Optimized */}
        <div className="text-center mt-4">
          <button
            onClick={fetchAllDeliveries}
            disabled={loading}
            className="px-3 sm:px-4 py-2 text-gray-600 hover:text-gray-900 text-xs sm:text-sm flex items-center space-x-2 space-x-reverse mx-auto disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 ml-1 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث البيانات</span>
          </button>
        </div>
      </div>
    </div>
  );
}