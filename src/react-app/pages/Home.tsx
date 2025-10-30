import { useAuth } from '@getmocha/users-service/react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Receipt, CreditCard, Shield, Upload, Search, BarChart3 } from 'lucide-react';

export default function Home() {
  const { user, isPending, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && user) {
      navigate('/dashboard');
    }
  }, [user, isPending, navigate]);

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="relative overflow-hidden bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2.5 rounded-xl shadow-lg">
                <Receipt className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                InvoiceVault
              </h1>
            </div>
            <button
              onClick={redirectToLogin}
              className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-8 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              تسجيل الدخول
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-indigo-600/5"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-8 leading-tight">
              إدارة ذكية للفواتير
              <span className="block bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                والبطاقات الائتمانية
              </span>
            </h2>
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              نظام متقدم لحفظ وإدارة الفواتير الإلكترونية مع أمان عالي لمعلومات البطاقات الائتمانية
            </p>
            <button
              onClick={redirectToLogin}
              className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-12 py-4 rounded-2xl text-lg font-medium hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 shadow-xl hover:shadow-2xl transform hover:-translate-y-1"
            >
              ابدأ الآن مجاناً
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h3 className="text-4xl font-bold text-gray-900 mb-6">
              مميزات متقدمة لإدارة أفضل
            </h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              كل ما تحتاجه لإدارة فواتيرك وبطاقاتك الائتمانية في مكان واحد آمن
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-200">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                <Upload className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">رفع الفواتير</h4>
              <p className="text-gray-600 leading-relaxed">
                ارفع فواتيرك بسهولة مع دعم جميع أنواع الملفات وحفظها بشكل آمن في السحابة
              </p>
            </div>

            <div className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-indigo-200">
              <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">إدارة البطاقات</h4>
              <p className="text-gray-600 leading-relaxed">
                احفظ معلومات بطاقاتك الائتمانية بأمان عالي مع تشفير متقدم للبيانات
              </p>
            </div>

            <div className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-purple-200">
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                <Search className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">بحث متقدم</h4>
              <p className="text-gray-600 leading-relaxed">
                ابحث في فواتيرك بسرعة حسب التاريخ، المبلغ، المورد، أو أي معيار آخر
              </p>
            </div>

            <div className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-green-200">
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                <BarChart3 className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">تقارير مالية</h4>
              <p className="text-gray-600 leading-relaxed">
                احصل على رؤى واضحة لإنفاقك مع تقارير مفصلة ورسوم بيانية تفاعلية
              </p>
            </div>

            <div className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-red-200">
              <div className="bg-gradient-to-br from-red-500 to-red-600 p-3 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">أمان عالي</h4>
              <p className="text-gray-600 leading-relaxed">
                حماية متقدمة لبياناتك مع تشفير من الطراز العسكري ومصادقة ثنائية
              </p>
            </div>

            <div className="group relative bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-orange-200">
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-xl w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                <Receipt className="h-8 w-8 text-white" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900 mb-4">تصنيف ذكي</h4>
              <p className="text-gray-600 leading-relaxed">
                تصنيف تلقائي للفواتير حسب النوع والفئة لتنظيم أفضل وإدارة أسهل
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-blue-600 to-indigo-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h3 className="text-4xl font-bold text-white mb-6">
            جاهز لتنظيم فواتيرك؟
          </h3>
          <p className="text-xl text-blue-100 mb-10">
            ابدأ رحلتك مع InvoiceVault واستمتع بإدارة ذكية وآمنة لجميع فواتيرك
          </p>
          <button
            onClick={redirectToLogin}
            className="bg-white text-blue-600 px-12 py-4 rounded-2xl text-lg font-bold hover:bg-gray-50 transition-all duration-200 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1"
          >
            ابدأ مجاناً الآن
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-2 rounded-xl">
                <Receipt className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-white">InvoiceVault</span>
            </div>
            <p className="text-gray-400">
              © 2025 InvoiceVault. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
