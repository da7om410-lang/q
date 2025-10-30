import { useAuth } from '@getmocha/users-service/react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Layout from '@/react-app/components/Layout';
import { 
  CreditCard, 
  Plus, 
  Star, 
  Trash2, 
  Eye, 
  EyeOff,
  Shield,
  X
} from 'lucide-react';
import type { CreditCard as CreditCardType, CreateCreditCard } from '@/shared/types';

export default function CreditCards() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [creditCards, setCreditCards] = useState<CreditCardType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCardNumbers, setShowCardNumbers] = useState<Set<number>>(new Set());

  const [formData, setFormData] = useState<CreateCreditCard>({
    card_name: '',
    card_number: '',
    card_type: 'visa',
    expiry_month: new Date().getMonth() + 1,
    expiry_year: new Date().getFullYear(),
    is_primary: false
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/');
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (user) {
      fetchCreditCards();
    }
  }, [user]);

  const fetchCreditCards = async () => {
    try {
      const response = await fetch('/api/credit-cards');
      const data = await response.json();
      setCreditCards(data);
    } catch (error) {
      console.error('Error fetching credit cards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/credit-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        await fetchCreditCards();
        setShowAddModal(false);
        resetForm();
      } else {
        console.error('Failed to create credit card');
      }
    } catch (error) {
      console.error('Error creating credit card:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه البطاقة؟')) return;

    try {
      const response = await fetch(`/api/credit-cards/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchCreditCards();
      } else {
        console.error('Failed to delete credit card');
      }
    } catch (error) {
      console.error('Error deleting credit card:', error);
    }
  };

  const toggleCardVisibility = (cardId: number) => {
    const newSet = new Set(showCardNumbers);
    if (newSet.has(cardId)) {
      newSet.delete(cardId);
    } else {
      newSet.add(cardId);
    }
    setShowCardNumbers(newSet);
  };

  const resetForm = () => {
    setFormData({
      card_name: '',
      card_number: '',
      card_type: 'visa',
      expiry_month: new Date().getMonth() + 1,
      expiry_year: new Date().getFullYear(),
      is_primary: false
    });
  };

  const getCardIcon = (cardType: string) => {
    switch (cardType) {
      case 'visa':
        return '💳';
      case 'mastercard':
        return '💳';
      case 'amex':
        return '💳';
      case 'discover':
        return '💳';
      default:
        return '💳';
    }
  };

  const getCardColor = (cardType: string) => {
    switch (cardType) {
      case 'visa':
        return 'from-blue-600 to-blue-800';
      case 'mastercard':
        return 'from-red-600 to-red-800';
      case 'amex':
        return 'from-green-600 to-green-800';
      case 'discover':
        return 'from-orange-600 to-orange-800';
      default:
        return 'from-gray-600 to-gray-800';
    }
  };

  const formatCardNumber = (cardNumber: string) => {
    return cardNumber.replace(/(.{4})/g, '$1 ').trim();
  };

  const detectCardType = (cardNumber: string): 'visa' | 'mastercard' | 'amex' | 'discover' => {
    const num = cardNumber.replace(/\D/g, '');
    if (num.startsWith('4')) return 'visa';
    if (num.startsWith('5') || num.startsWith('2')) return 'mastercard';
    if (num.startsWith('3')) return 'amex';
    if (num.startsWith('6')) return 'discover';
    return 'visa';
  };

  const handleCardNumberChange = (value: string) => {
    const cleanNumber = value.replace(/\D/g, '').slice(0, 16);
    const detectedType = detectCardType(cleanNumber);
    
    setFormData({ 
      ...formData, 
      card_number: cleanNumber,
      card_type: detectedType
    });
  };

  if (isPending || isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      </Layout>
    );
  }

  if (!user) return null;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">البطاقات الائتمانية</h1>
            <p className="text-gray-600 mt-1">إدارة بطاقاتك الائتمانية بأمان</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-emerald-700 text-white px-6 py-3 rounded-xl font-medium hover:from-green-700 hover:to-emerald-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <Plus className="h-5 w-5" />
            <span>إضافة بطاقة</span>
          </button>
        </div>

        {/* Security Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start space-x-3">
            <Shield className="h-6 w-6 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900 mb-1">أمان عالي المستوى</h3>
              <p className="text-sm text-blue-700">
                جميع بيانات البطاقات محفوظة بتشفير متقدم. نحن نحفظ فقط آخر 4 أرقام من البطاقة للعرض الآمن.
              </p>
            </div>
          </div>
        </div>

        {/* Credit Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {creditCards.map((card) => (
            <div key={card.id} className="relative">
              {card.is_primary && (
                <div className="absolute -top-2 -right-2 z-10">
                  <div className="bg-yellow-500 text-white p-2 rounded-full shadow-lg">
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                </div>
              )}
              
              <div className={`bg-gradient-to-br ${getCardColor(card.card_type)} rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1`}>
                <div className="flex justify-between items-start mb-6">
                  <div className="text-2xl">{getCardIcon(card.card_type)}</div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => toggleCardVisibility(card.id)}
                      className="text-white/80 hover:text-white p-1"
                    >
                      {showCardNumbers.has(card.id) ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(card.id)}
                      className="text-white/80 hover:text-red-300 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="font-mono text-lg tracking-wider mb-2">
                    {showCardNumbers.has(card.id) ? (
                      formatCardNumber(`**** **** **** ${card.card_number_last_four}`)
                    ) : (
                      '**** **** **** ****'
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-white/70 uppercase tracking-wider mb-1">Card Holder</p>
                    <p className="font-medium truncate">{card.card_name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/70 uppercase tracking-wider mb-1">Expires</p>
                    <p className="font-medium">
                      {card.expiry_month.toString().padStart(2, '0')}/{card.expiry_year.toString().slice(-2)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-white/70 uppercase tracking-wider">
                      {card.card_type}
                    </span>
                    {card.is_primary && (
                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                        البطاقة الرئيسية
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {creditCards.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد بطاقات ائتمانية</h3>
            <p className="text-gray-500 mb-4">أضف بطاقتك الائتمانية الأولى</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors duration-200"
            >
              <Plus className="h-5 w-5" />
              <span>إضافة بطاقة</span>
            </button>
          </div>
        )}

        {/* Add Credit Card Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm">
            <div className="flex min-h-full items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">إضافة بطاقة ائتمانية</h2>
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      اسم حامل البطاقة *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.card_name}
                      onChange={(e) => setFormData({ ...formData, card_name: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="مثال: أحمد محمد"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      رقم البطاقة *
                    </label>
                    <input
                      type="text"
                      required
                      value={formatCardNumber(formData.card_number)}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent font-mono"
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      نوع البطاقة المكتشف: {formData.card_type.toUpperCase()}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        شهر انتهاء الصلاحية *
                      </label>
                      <select
                        required
                        value={formData.expiry_month}
                        onChange={(e) => setFormData({ ...formData, expiry_month: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                          <option key={month} value={month}>
                            {month.toString().padStart(2, '0')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        سنة انتهاء الصلاحية *
                      </label>
                      <select
                        required
                        value={formData.expiry_year}
                        onChange={(e) => setFormData({ ...formData, expiry_year: parseInt(e.target.value) })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i).map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id="is_primary"
                      checked={formData.is_primary}
                      onChange={(e) => setFormData({ ...formData, is_primary: e.target.checked })}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <label htmlFor="is_primary" className="text-sm text-gray-700">
                      تعيين كبطاقة رئيسية
                    </label>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                    <div className="flex items-start space-x-3">
                      <Shield className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-yellow-800">
                          <strong>ملاحظة أمنية:</strong> سيتم حفظ آخر 4 أرقام فقط من البطاقة. رقم البطاقة الكامل لن يُحفظ لضمان الأمان.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4 pt-6">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="px-6 py-3 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl hover:from-green-700 hover:to-emerald-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'جاري الحفظ...' : 'حفظ البطاقة'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
