import { useEffect, useState } from 'react';
import { AdminHeader } from './AdminHeader';
import { getStoredSession, getStoredToken } from '../../auth/session';
import { useNavigate } from 'react-router-dom';

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://be-tram-phim.onrender.com').replace(/\/+$/, '');

interface RecentBooking {
  bookingId: number;
  customerName: string;
  movieTitle: string;
  showtimeInfo: string;
  total: number;
  status: string;
}

interface DashboardStats {
  totalRevenue: number;
  totalTickets: number;
  activeMoviesCount: number;
  recentBookings: RecentBooking[];
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === 'paid' || s === 'completed') {
    return (
      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Đã thanh toán</span>
    );
  }
  if (s === 'pending') {
    return (
      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">Đang xử lý</span>
    );
  }
  return <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">Đã hủy</span>;
}

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const session = getStoredSession();
  const fullName = session?.full_name || 'Admin';

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const token = getStoredToken();
      const res = await fetch(`${baseUrl}/api/admin/dashboard/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Lỗi tải thống kê:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) {
      setIsSearching(false);
      fetchStats();
      return;
    }

    const idNum = parseInt(searchId.replace(/\D/g, ''));
    if (isNaN(idNum)) return;

    setLoading(true);
    setIsSearching(true);
    try {
      const token = getStoredToken();
      const res = await fetch(`${baseUrl}/api/admin/dashboard/search?id=${idNum}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const booking = await res.json();
        setStats(prev => prev ? { ...prev, recentBookings: [booking] } : null);
      } else {
        setStats(prev => prev ? { ...prev, recentBookings: [] } : null);
      }
    } catch (err) {
      console.error("Lỗi tìm kiếm:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (n: number) => {
    return (n / 1000).toLocaleString('vi-VN') + 'K';
  };

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen selection:bg-primary-container selection:text-on-primary-container antialiased">
      <AdminHeader activeNav="overview" />

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-headline font-extrabold tracking-tight text-on-background">
              Chào buổi sáng, {fullName.split(' ').pop()}
            </h1>
            <p className="text-on-surface-variant mt-1">
              Dưới đây là tình hình kinh doanh của CineAura hôm nay.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/admin/phim')}
              type="button"
              className="px-5 py-2.5 bg-gradient-to-r from-primary to-primary-container text-white font-semibold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              Thêm phim mới
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-7xl text-primary">payments</span>
            </div>
            <div className="relative z-10">
              <p className="text-on-surface-variant font-medium mb-1">Tổng doanh thu</p>
              <h2 className="text-3xl font-headline font-black text-on-surface">
                {loading && !isSearching ? '...' : formatMoney(stats?.totalRevenue || 0)}
              </h2>
              <div className="mt-4 flex items-center gap-2 text-green-600 text-sm font-bold bg-green-50 w-fit px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-xs">trending_up</span>
                + Thật
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-7xl text-secondary">confirmation_number</span>
            </div>
            <div className="relative z-10">
              <p className="text-on-surface-variant font-medium mb-1">Tổng lượt đặt vé (Đã thanh toán)</p>
              <h2 className="text-3xl font-headline font-black text-on-surface">
                {loading && !isSearching ? '...' : (stats?.totalTickets || 0).toLocaleString()}
              </h2>
              <div className="mt-4 flex items-center gap-2 text-green-600 text-sm font-bold bg-green-50 w-fit px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-xs">analytics</span>
                Live
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-7xl text-tertiary">movie</span>
            </div>
            <div className="relative z-10">
              <p className="text-on-surface-variant font-medium mb-1">Phim đang/sắp chiếu</p>
              <h2 className="text-3xl font-headline font-black text-on-surface">
                {loading && !isSearching ? '...' : (stats?.activeMoviesCount || 0)}
              </h2>
              <div className="mt-4 flex items-center gap-2 text-on-surface-variant text-sm font-medium bg-surface-container w-fit px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-xs">schedule</span>
                Active
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-8 rounded-3xl overflow-hidden min-h-[400px]">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
            <h3 className="text-xl font-headline font-bold text-on-surface">Lịch sử giao dịch</h3>
            
            <form onSubmit={handleSearch} className="relative w-full sm:w-auto">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
                search
              </span>
              <input
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2 bg-surface-container-low border border-surface-container-high rounded-xl text-sm focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none"
                placeholder="Tìm mã đơn (CA-XXX)..."
                type="text"
              />
            </form>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
            </div>
          ) : (
            <div className="overflow-x-auto hide-scrollbar">
              <table className="w-full text-left min-w-[640px]">
                <thead>
                  <tr className="text-on-surface-variant text-sm font-bold border-b border-surface-container-low">
                    <th className="pb-4">Mã đơn</th>
                    <th className="pb-4">Khách hàng</th>
                    <th className="pb-4">Phim</th>
                    <th className="pb-4">Thời gian chiếu</th>
                    <th className="pb-4">Tổng tiền</th>
                    <th className="pb-4">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {(stats?.recentBookings || []).map((row) => (
                    <tr key={row.bookingId} className="hover:bg-surface-container-low/30 transition-colors">
                      <td className="py-5 font-bold text-sm text-primary">#CA-{row.bookingId}</td>
                      <td className="py-5">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-primary">
                            {row.customerName.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium">{row.customerName}</span>
                        </div>
                      </td>
                      <td className="py-5 text-sm font-medium">{row.movieTitle}</td>
                      <td className="py-5 text-sm text-on-surface-variant">{row.showtimeInfo}</td>
                      <td className="py-5 text-sm font-bold text-on-surface">{row.total.toLocaleString()}đ</td>
                      <td className="py-5">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentBookings || stats.recentBookings.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-on-surface-variant">
                        Chưa có giao dịch nào được ghi nhận.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <footer className="bg-white border-t border-surface-container-high py-8">
        <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-on-surface-variant text-sm font-medium">
              © 2026 CineAura Bright Admin Panel. Toàn bộ dữ liệu được quản trị bảo mật.
            </p>
        </div>
      </footer>
    </div>
  );
}
