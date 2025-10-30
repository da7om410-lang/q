import { useAuth } from '@getmocha/users-service/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Layout from '@/react-app/components/Layout';
import { FileText, CreditCard, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import type { Invoice, CreditCard as CreditCardType } from '@/shared/types';

export default function Dashboard() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [creditCards, setCreditCards] = useState<CreditCardType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/');
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      Promise.all([
        fetch('/api/invoices').then(res => res.json()),
        fetch('/api/credit-cards').then(res => res.json())
      ]).then(([invoicesData, cardsData]) => {
        setInvoices(invoicesData);
        setCreditCards(cardsData);
        setIsLoading(false);
      }).catch(error => {
        console.error('Error fetching data:', error);
        setIsLoading(false);
      });
    }
  }, [user]);

  if (isPending || isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      </Layout>
    );
  }

  if (!user) {
    return null;
  }

  // Calculate statistics
  const totalInvoices = invoices.length;
  const totalAmount = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const thisMonthInvoices = invoices.filter(invoice => {
    const invoiceDate = new Date(invoice.invoice_date);
    const now = new Date();
    return invoiceDate.getMonth() === now.getMonth() && invoiceDate.getFullYear() === now.getFullYear();
  });
  const thisMonthAmount = thisMonthInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">مرحباً بك، {user.google_user_data.given_name || 'صديقي'}</h1>
          <p className="text-blue-100">إليك نظرة سريعة على فواتيرك وبطاقاتك الائتمانية</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي الفواتير</p>
                <p className="text-2xl font-bold text-gray-900">{totalInvoices}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">إجمالي المبلغ</p>
                <p className="text-2xl font-bold text-gray-900">${totalAmount.toFixed(2)}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">هذا الشهر</p>
                <p className="text-2xl font-bold text-gray-900">{thisMonthInvoices.length}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">البطاقات</p>
                <p className="text-2xl font-bold text-gray-900">{creditCards.length}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <CreditCard className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Invoices and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Invoices */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-100 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">أحدث الفواتير</h2>
              <button
                onClick={() => navigate('/invoices')}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                عرض الكل
              </button>
            </div>
            <div className="space-y-4">
              {invoices.slice(0, 5).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{invoice.title}</p>
                    <p className="text-sm text-gray-600">{invoice.vendor_name || 'غير محدد'}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">${invoice.amount}</p>
                    <p className="text-sm text-gray-500">{new Date(invoice.invoice_date).toLocaleDateString('ar-SA')}</p>
                  </div>
                </div>
              ))}
              {invoices.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>لم تقم بإضافة أي فواتير بعد</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-100 shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 mb-6">إجراءات سريعة</h2>
            <div className="space-y-4">
              <button
                onClick={() => navigate('/invoices')}
                className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5" />
                  <span className="font-medium">إضافة فاتورة جديدة</span>
                </div>
              </button>
              
              <button
                onClick={() => navigate('/credit-cards')}
                className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-lg hover:from-green-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <div className="flex items-center space-x-3">
                  <CreditCard className="h-5 w-5" />
                  <span className="font-medium">إضافة بطاقة ائتمانية</span>
                </div>
              </button>

              <div className="p-4 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg border">
                <div className="flex items-center space-x-3 mb-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <span className="font-medium text-purple-900">إجمالي الشهر الحالي</span>
                </div>
                <p className="text-2xl font-bold text-purple-900">${thisMonthAmount.toFixed(2)}</p>
                <p className="text-sm text-purple-700">{thisMonthInvoices.length} فاتورة</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
