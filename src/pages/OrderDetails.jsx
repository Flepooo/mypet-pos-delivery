import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Phone,
  Calendar,
  Clock,
  Building,
  ShoppingBag,
  CreditCard,
  Truck,
  Package,
  CheckCircle,
  XCircle,
  AlertCircle,
  MapPin,
  FileText,
  Receipt,
  DollarSign,
  Hash,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Home,
  Plus,
  Edit2,
  Check,
  X,
  UserCheck,
  UserPlus
} from "lucide-react";

export default function DeliveryOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);
  const [payments, setPayments] = useState([]);
  const [delivery, setDelivery] = useState(null);
  const [expandedItems, setExpandedItems] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState("details");
  
  // Current user info
  const [currentUser, setCurrentUser] = useState(null);
  
  // Address Management
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddress, setNewAddress] = useState("");
  const [customerAddresses, setCustomerAddresses] = useState([]);
  
  // Delivery Status Update
  const [showDeliveryStatusModal, setShowDeliveryStatusModal] = useState(false);
  const [deliveryStatuses, setDeliveryStatuses] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [deliveryNote, setDeliveryNote] = useState("");
  
  // Payment Status Update
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentStatuses, setPaymentStatuses] = useState([]);
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState(null);

  // Get current user from token
  const getCurrentUser = () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setCurrentUser({
          id: payload.user_id,
          name: payload.name,
          role: payload.role
        });
      }
    } catch (error) {
      console.error("Error getting current user:", error);
    }
  };

  // Fetch order data
  const fetchOrderData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const orderRes = await fetch(`http://localhost:3000/api/orders/${id}`, {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (!orderRes.ok) {
        if (orderRes.status === 404) {
          navigate("/delivery/orders");
          return;
        }
        throw new Error("فشل في تحميل بيانات الطلب");
      }
      
      const orderData = await orderRes.json();
      setOrder(orderData);
      setPayments(orderData.payments || []);
      setDelivery(orderData.delivery);
      
      // Fetch customer addresses if customer exists
      if (orderData.customer_id) {
        fetchCustomerAddresses(orderData.customer_id);
      }
      
    } catch (error) {
      console.error("Error fetching order:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customer addresses
  const fetchCustomerAddresses = async (customerId) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/customers/${customerId}`, {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setCustomerAddresses(data.addresses || []);
      }
    } catch (error) {
      console.error("Error fetching customer addresses:", error);
    }
  };

  // Fetch delivery statuses
  const fetchDeliveryStatuses = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("http://localhost:3000/api/deliveries/statuses", {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setDeliveryStatuses(data.statuses || []);
      }
    } catch (error) {
      console.error("Error fetching delivery statuses:", error);
    }
  };

  // Fetch payment statuses
  const fetchPaymentStatuses = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch("http://localhost:3000/api/payments/statuses", {
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setPaymentStatuses(data.statuses || []);
      }
    } catch (error) {
      console.error("Error fetching payment statuses:", error);
    }
  };

  // Add new address for customer
  const addCustomerAddress = async () => {
    try {
      if (!newAddress.trim()) {
        setError("العنوان مطلوب");
        return;
      }
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/customers/${order.customer_id}/addresses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ address: newAddress })
      });
      
      if (res.ok) {
        setSuccess("تم إضافة العنوان بنجاح");
        setShowAddressModal(false);
        setNewAddress("");
        fetchCustomerAddresses(order.customer_id);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const data = await res.json();
        throw new Error(data.error || "فشل في إضافة العنوان");
      }
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  // Assign delivery to current user
  const assignDeliveryToMe = async () => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // If delivery doesn't exist, create it
      if (!delivery) {
        const createRes = await fetch("http://localhost:3000/api/deliveries", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            order_id: id,
            delivery_user_id: currentUser.id,
            status_id: 2 // Assigned status
          })
        });
        
        if (!createRes.ok) {
          const data = await createRes.json();
          throw new Error(data.error || "فشل في إنشاء التوصيل");
        }
        
        setSuccess("تم استلام الطلب بنجاح");
      } else {
        // Update existing delivery to assign to current user
        const updateRes = await fetch(`http://localhost:3000/api/deliveries/${delivery.delivery_id}/assign`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            delivery_user_id: currentUser.id,
            status_id: 2 // Assigned status
          })
        });
        
        if (!updateRes.ok) {
          const data = await updateRes.json();
          throw new Error(data.error || "فشل في تعيين المندوب");
        }
        
        setSuccess("تم تعيينك مندوباً لهذا الطلب");
      }
      
      fetchOrderData();
      setTimeout(() => setSuccess(null), 3000);
      
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  // Update delivery status
  const updateDeliveryStatus = async () => {
    try {
      if (!selectedStatus) {
        setError("يرجى اختيار حالة التوصيل");
        return;
      }
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      const res = await fetch(`http://localhost:3000/api/deliveries/${delivery.delivery_id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ 
          status_id: selectedStatus,
          note: deliveryNote 
        })
      });
      
      if (res.ok) {
        setSuccess("تم تحديث حالة التوصيل بنجاح");
        setShowDeliveryStatusModal(false);
        setSelectedStatus(null);
        setDeliveryNote("");
        fetchOrderData();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const data = await res.json();
        throw new Error(data.error || "فشل في تحديث حالة التوصيل");
      }
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  // Update payment status - Fixed version
  const updatePaymentStatus = async () => {
    try {
      if (!selectedPaymentStatus) {
        setError("يرجى اختيار حالة الدفع");
        return;
      }
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      // Try different possible endpoints
      const endpoints = [
        {
          url: `http://localhost:3000/api/payments/${selectedPayment.payment_id}`,
          body: { status_id: selectedPaymentStatus }
        },
        {
          url: `http://localhost:3000/api/payments/${selectedPayment.payment_id}/status`,
          body: { status_id: selectedPaymentStatus }
        },
        {
          url: `http://localhost:3000/api/payments/status/${selectedPayment.payment_id}`,
          body: { status_id: selectedPaymentStatus }
        },
        {
          url: `http://localhost:3000/api/payments/${selectedPayment.payment_id}`,
          body: { 
            payment_id: selectedPayment.payment_id,
            status_id: selectedPaymentStatus 
          }
        }
      ];
      
      let success = false;
      let errorMessage = "";
      let lastResponse = null;
      
      for (const endpoint of endpoints) {
        try {
          console.log("Trying endpoint:", endpoint.url);
          
          const res = await fetch(endpoint.url, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(endpoint.body)
          });
          
          lastResponse = res;
          
          if (res.ok) {
            success = true;
            console.log("Success with endpoint:", endpoint.url);
            break;
          } else {
            const data = await res.json().catch(() => ({}));
            errorMessage = data.error || data.message || `فشل (${res.status})`;
            console.log(`Endpoint ${endpoint.url} failed:`, errorMessage);
          }
        } catch (err) {
          console.log(`Endpoint ${endpoint.url} error:`, err);
          errorMessage = err.message;
        }
      }
      
      if (success) {
        setSuccess("تم تحديث حالة الدفع بنجاح");
        setShowPaymentModal(false);
        setSelectedPayment(null);
        setSelectedPaymentStatus(null);
        
        // Refresh order data to show updated payment status
        await fetchOrderData();
        
        setTimeout(() => setSuccess(null), 3000);
      } else {
        // If all endpoints failed, show the last response status
        if (lastResponse && lastResponse.status === 404) {
          throw new Error("لم يتم العثور على نقطة نهاية تحديث الدفع. يرجى التحقق من الـ API");
        } else {
          throw new Error(errorMessage || "فشل في تحديث حالة الدفع");
        }
      }
      
    } catch (error) {
      console.error("Payment update error:", error);
      setError(error.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  useEffect(() => {
    getCurrentUser();
    if (id) {
      fetchOrderData();
      fetchDeliveryStatuses();
      fetchPaymentStatuses();
    }
  }, [id]);

  const toggleItemExpansion = (itemId) => {
    setExpandedItems(prev => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return "0.00 ج.م";
    return new Intl.NumberFormat('ar-EG', {
      style: 'currency',
      currency: 'EGP',
      minimumFractionDigits: 2
    }).format(parseFloat(amount));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChannelInfo = (channel) => {
    const channelMap = {
      'branch': { label: 'الفرع', color: 'bg-blue-100 text-blue-800', icon: Building },
      'website': { label: 'الموقع', color: 'bg-purple-100 text-purple-800', icon: ShoppingBag },
      'instashop': { label: 'إنستاشوب', color: 'bg-pink-100 text-pink-800', icon: ShoppingBag },
      'talabat': { label: 'طلبات', color: 'bg-orange-100 text-orange-800', icon: ShoppingBag }
    };
    return channelMap[channel] || { label: channel, color: 'bg-gray-100 text-gray-800', icon: ShoppingBag };
  };

  const getPaymentStatus = (statusName) => {
    const statusMap = {
      'paid': { text: 'مدفوع', color: 'bg-green-100 text-green-800' },
      'pending delivery': { text: 'معلق للتوصيل', color: 'bg-yellow-100 text-yellow-800' },
      'pending client': { text: 'معلق للعميل', color: 'bg-orange-100 text-orange-800' },
      'pending bank': { text: 'معلق للبنك', color: 'bg-blue-100 text-blue-800' },
      'failed': { text: 'فشل', color: 'bg-red-100 text-red-800' }
    };
    return statusMap[statusName] || { text: statusName, color: 'bg-gray-100 text-gray-800' };
  };

  const getDeliveryStatus = (status) => {
    const statusMap = {
      'pending': { text: 'قيد الانتظار', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'assigned': { text: 'مُكلف', color: 'bg-blue-100 text-blue-800', icon: UserCheck },
      'delivered': { text: 'تم التسليم', color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'failed': { text: 'فشل التوصيل', color: 'bg-red-100 text-red-800', icon: XCircle },
      'cancelled': { text: 'ملغي', color: 'bg-gray-100 text-gray-800', icon: XCircle }
    };
    
    if (!status) return { text: 'غير محدد', color: 'bg-gray-100 text-gray-800', icon: AlertCircle };
    
    const statusKey = status.toLowerCase();
    return statusMap[statusKey] || { text: status, color: 'bg-gray-100 text-gray-800', icon: AlertCircle };
  };

  // Check if current user is assigned to this delivery
  const isCurrentUserAssigned = () => {
    if (!delivery || !currentUser) return false;
    return delivery.delivery_user_id === currentUser.id;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">جاري تحميل بيانات الطلب...</p>
        </div>
      </div>
    );
  }

  if (!order && !error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6" dir="rtl">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-600 mb-2">الطلب غير موجود</h2>
          <p className="text-gray-500 mb-6">الطلب الذي تبحث عنه غير موجود أو تم حذفه</p>
          <Link
            to="/delivery/orders"
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
          >
            <ArrowLeft className="w-4 h-4" />
            العودة للطلبات
          </Link>
        </div>
      </div>
    );
  }

  // Calculate totals
  const totalPaid = payments.reduce((sum, payment) => {
    if (payment.status_name === 'paid') {
      return sum + parseFloat(payment.amount || 0);
    }
    return sum;
  }, 0);
  
  const channelInfo = getChannelInfo(order.channel);
  const deliveryStatus = getDeliveryStatus(delivery?.status_name);

  const tabs = [
    { id: "details", label: "التفاصيل", icon: FileText },
    { id: "payments", label: "المدفوعات", icon: CreditCard, count: payments.length },
    { id: "items", label: "المنتجات", icon: Package, count: order.items?.length || 0 }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6" dir="rtl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Link
              to="/delivery/orders"
              className="p-2 hover:bg-white rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">طلب #{order.order_id}</h1>
              <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(order.created_at)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex gap-2">
            {/* Show "استلام الطلب" button if no delivery or not assigned to current user */}
            {(!delivery || !isCurrentUserAssigned()) && (
              <button
                onClick={assignDeliveryToMe}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                استلام الطلب
              </button>
            )}
            
            <button
              onClick={fetchOrderData}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              تحديث
            </button>
          </div>
        </div>
        
        {/* Success/Error Alerts */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}
        
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}
        
        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">إجمالي الطلب</p>
                <p className="text-xl font-bold">{formatCurrency(order.total)}</p>
              </div>
              <DollarSign className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">المدفوع</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
              </div>
              <CreditCard className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">حالة التوصيل</p>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${deliveryStatus.color}`}>
                    {deliveryStatus.text}
                  </span>
                  {isCurrentUserAssigned() && (
                    <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full">
                      أنت المكلف
                    </span>
                  )}
                </div>
              </div>
              <Truck className="w-6 h-6 text-gray-400" />
            </div>
          </div>
          
          <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500 mb-1">القناة</p>
                <span className={`px-2 py-1 rounded-full text-xs ${channelInfo.color}`}>
                  {channelInfo.label}
                </span>
              </div>
              {React.createElement(channelInfo.icon, { className: "w-6 h-6 text-gray-400" })}
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-2 border-b border-gray-200">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium flex items-center gap-2 border-b-2 transition-colors ${
                  isActive
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.count !== undefined && (
                  <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      {/* Main Content */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {/* Details Tab */}
        {activeTab === "details" && (
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Customer Information */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-gray-500" />
                    معلومات العميل
                  </h2>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg">
                        {order.customer_name || "زائر"}
                      </h3>
                      {order.customer_phone && (
                        <div className="flex items-center gap-2 text-gray-600 mt-2">
                          <Phone className="w-4 h-4" />
                          <span dir="ltr">{order.customer_phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Customer Addresses */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium text-gray-700 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        العناوين
                      </h4>
                      {order.customer_id && (
                        <button
                          onClick={() => setShowAddressModal(true)}
                          className="text-indigo-600 hover:text-indigo-700 text-sm flex items-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة عنوان
                        </button>
                      )}
                    </div>
                    
                    {customerAddresses.length > 0 ? (
                      <div className="space-y-3">
                        {customerAddresses.map((address, idx) => (
                          <div key={idx} className="bg-white rounded-lg p-3 border border-gray-200">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                              <span className="text-gray-700">{address}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 bg-white rounded-lg border border-gray-200">
                        <MapPin className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">لا توجد عناوين مسجلة</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery Status with Update Button */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium text-gray-700 flex items-center gap-2">
                      <Truck className="w-4 h-4" />
                      حالة التوصيل
                    </h3>
                    {delivery && isCurrentUserAssigned() && (
                      <button
                        onClick={() => {
                          setSelectedStatus(delivery.status_id);
                          setShowDeliveryStatusModal(true);
                        }}
                        className="text-indigo-600 hover:text-indigo-700 text-sm flex items-center gap-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        تحديث الحالة
                      </button>
                    )}
                  </div>
                  
                  {delivery ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">الحالة الحالية:</span>
                        <span className={`px-3 py-1 rounded-full text-sm ${deliveryStatus.color}`}>
                          {deliveryStatus.text}
                        </span>
                      </div>
                      
                      {/* Delivery Person Info */}
                      <div className="border-t border-gray-200 pt-3">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">مندوب التوصيل</h4>
                        {delivery.delivery_person_name ? (
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-full ${
                              isCurrentUserAssigned() ? 'bg-green-100' : 'bg-gray-100'
                            }`}>
                              {isCurrentUserAssigned() ? (
                                <UserCheck className="w-4 h-4 text-green-600" />
                              ) : (
                                <User className="w-4 h-4 text-gray-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{delivery.delivery_person_name}</p>
                              {isCurrentUserAssigned() && (
                                <p className="text-xs text-green-600">أنت المكلف بهذا الطلب</p>
                              )}
                            </div>
                          </div>
                        ) : (
                          <p className="text-gray-500 text-sm">لم يتم تعيين مندوب بعد</p>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-500">
                        آخر تحديث: {formatDate(delivery.updated_at)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Truck className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">لم يتم بدء التوصيل بعد</p>
                      {!isCurrentUserAssigned() && (
                        <button
                          onClick={assignDeliveryToMe}
                          className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm"
                        >
                          استلام الطلب
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Order Information */}
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-gray-500" />
                  معلومات الطلب
                </h2>
                
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">رقم الطلب:</span>
                    <span className="font-medium">#{order.order_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">تاريخ الطلب:</span>
                    <span className="font-medium">{formatDate(order.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">القناة:</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${channelInfo.color}`}>
                      {channelInfo.label}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">الفرع:</span>
                    <span className="font-medium">{order.branch_name || "غير محدد"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">عدد المنتجات:</span>
                    <span className="font-medium">{order.items?.length || 0}</span>
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    ملخص الدفع
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">إجمالي الطلب:</span>
                      <span className="font-bold">{formatCurrency(order.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">المدفوع:</span>
                      <span className="text-green-600 font-bold">{formatCurrency(totalPaid)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-gray-200">
                      <span className="text-gray-600">المتبقي:</span>
                      <span className={`font-bold ${order.total - totalPaid > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(order.total - totalPaid)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">المدفوعات</h2>
              <div className="text-gray-600">{payments.length} مدفوعات</div>
            </div>
            
            {/* Payment Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">إجمالي الطلب</p>
                  <p className="font-bold text-lg">{formatCurrency(order.total)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">المدفوع</p>
                  <p className="font-bold text-lg text-green-600">{formatCurrency(totalPaid)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">المتبقي</p>
                  <p className={`font-bold text-lg ${order.total - totalPaid > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(order.total - totalPaid)}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Payment List */}
            {payments.length > 0 ? (
              <div className="space-y-3">
                {payments.map((payment, index) => {
                  const paymentStatus = getPaymentStatus(payment.status_name);
                  
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <div className={`p-2 rounded-lg ${
                              payment.method === 'cash' ? 'bg-green-100 text-green-600' :
                              payment.method === 'visa' ? 'bg-blue-100 text-blue-600' :
                              'bg-purple-100 text-purple-600'
                            }`}>
                              <CreditCard className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-medium">
                                {payment.method === 'cash' ? 'كاش' :
                                 payment.method === 'visa' ? 'فيزا' :
                                 'محفظة'}
                              </p>
                              <p className="text-sm text-gray-500">{formatDate(payment.created_at)}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg mb-1">{formatCurrency(payment.amount)}</p>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs ${paymentStatus.color}`}>
                              {paymentStatus.text}
                            </span>
                            {/* Only allow status update if user is assigned to delivery */}
                            {isCurrentUserAssigned() && (
                              <button
                                onClick={() => {
                                  setSelectedPayment(payment);
                                  setSelectedPaymentStatus(payment.status_id);
                                  setShowPaymentModal(true);
                                }}
                                className="text-indigo-600 hover:text-indigo-700"
                                title="تحديث الحالة"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">لا توجد مدفوعات</p>
              </div>
            )}
          </div>
        )}
        
        {/* Items Tab */}
        {activeTab === "items" && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-900">المنتجات</h2>
              <div className="text-gray-600">{order.items?.length || 0} منتجات</div>
            </div>
            
            {order.items && order.items.length > 0 ? (
              <div className="space-y-4">
                {order.items.map((item, index) => {
                  const isExpanded = expandedItems[item.order_item_id];
                  const itemTotal = parseFloat(item.quantity * item.price);
                  
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                                <Package className="w-5 h-5 text-indigo-600" />
                              </div>
                              <div>
                                <p className="font-medium">{item.product_name}</p>
                                {item.brand_name && (
                                  <p className="text-sm text-gray-600">{item.brand_name}</p>
                                )}
                                {item.variation_sku && (
                                  <p className="text-xs text-gray-500 mt-1">كود: {item.variation_sku}</p>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="font-bold text-lg">{formatCurrency(itemTotal)}</p>
                            <div className="flex items-center gap-4 mt-2">
                              <span className="text-gray-600">{item.quantity} × {formatCurrency(item.price)}</span>
                              <button
                                onClick={() => toggleItemExpansion(item.order_item_id)}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className="bg-gray-50 p-4 border-t border-gray-200">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">تفاصيل المنتج</p>
                              <div className="space-y-1">
                                {item.product_type && (
                                  <p className="text-sm"><span className="font-medium">النوع:</span> {item.product_type}</p>
                                )}
                                <p className="text-sm"><span className="font-medium">كود المنتج:</span> {item.product_id}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-600 mb-2">تفاصيل السعر</p>
                              <div className="space-y-1">
                                <p className="text-sm"><span className="font-medium">الكمية:</span> {item.quantity}</p>
                                <p className="text-sm"><span className="font-medium">سعر الوحدة:</span> {formatCurrency(item.price)}</p>
                                <p className="text-sm font-medium"><span className="font-medium">الإجمالي:</span> {formatCurrency(itemTotal)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Order Total */}
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg">إجمالي الطلب</span>
                    <span className="font-bold text-xl text-indigo-600">{formatCurrency(order.total)}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">لا توجد منتجات في هذا الطلب</p>
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">إضافة عنوان جديد</h3>
                <button
                  onClick={() => {
                    setShowAddressModal(false);
                    setNewAddress("");
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    العنوان
                  </label>
                  <textarea
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    placeholder="أدخل العنوان بالتفصيل"
                    className="w-full p-3 border border-gray-300 rounded-lg h-32"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowAddressModal(false);
                    setNewAddress("");
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={addCustomerAddress}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  إضافة العنوان
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Update Delivery Status Modal */}
      {showDeliveryStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">تحديث حالة التوصيل</h3>
                <button
                  onClick={() => {
                    setShowDeliveryStatusModal(false);
                    setSelectedStatus(null);
                    setDeliveryNote("");
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الحالة
                  </label>
                  <select
                    value={selectedStatus || ""}
                    onChange={(e) => setSelectedStatus(parseInt(e.target.value))}
                    className="w-full p-3 border border-gray-300 rounded-lg"
                  >
                    <option value="">اختر الحالة</option>
                    {deliveryStatuses.map(status => (
                      <option key={status.status_id} value={status.status_id}>
                        {status.name === 'pending' ? 'قيد الانتظار' :
                         status.name === 'assigned' ? 'مُكلف' :
                         status.name === 'delivered' ? 'تم التسليم' :
                         status.name === 'failed' ? 'فشل التوصيل' :
                         status.name === 'cancelled' ? 'ملغي' :
                         status.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ملاحظات (اختياري)
                  </label>
                  <textarea
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="أضف ملاحظات حول التوصيل"
                    className="w-full p-3 border border-gray-300 rounded-lg h-24"
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowDeliveryStatusModal(false);
                    setSelectedStatus(null);
                    setDeliveryNote("");
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={updateDeliveryStatus}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  تحديث الحالة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Update Payment Status Modal */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold">تحديث حالة الدفع</h3>
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setSelectedPayment(null);
                    setSelectedPaymentStatus(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Payment Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">المبلغ:</span>
                    <span className="font-bold">{formatCurrency(selectedPayment.amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">طريقة الدفع:</span>
                    <span>
                      {selectedPayment.method === 'cash' ? 'كاش' :
                       selectedPayment.method === 'visa' ? 'فيزا' :
                       'محفظة'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">رقم العملية:</span>
                    <span className="text-sm">#{selectedPayment.payment_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">الحالة الحالية:</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${getPaymentStatus(selectedPayment.status_name).color}`}>
                      {getPaymentStatus(selectedPayment.status_name).text}
                    </span>
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  الحالة الجديدة
                </label>
                <select
                  value={selectedPaymentStatus || ""}
                  onChange={(e) => setSelectedPaymentStatus(parseInt(e.target.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg"
                >
                  <option value="">اختر الحالة</option>
                  {paymentStatuses.map(status => (
                    <option key={status.status_id} value={status.status_id}>
                      {status.name === 'paid' ? 'مدفوع' :
                       status.name === 'pending delivery' ? 'معلق للتوصيل' :
                       status.name === 'pending client' ? 'معلق للعميل' :
                       status.name === 'pending bank' ? 'معلق للبنك' :
                       status.name === 'failed' ? 'فشل' :
                       status.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setSelectedPayment(null);
                    setSelectedPaymentStatus(null);
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  onClick={updatePaymentStatus}
                  disabled={!selectedPaymentStatus}
                  className={`flex-1 px-4 py-3 rounded-lg ${
                    selectedPaymentStatus
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  تحديث الحالة
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}