import { useEffect, useState } from 'react';
import { AdminHeader } from './AdminHeader';
import { getStoredToken } from '../../auth/session';

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://be-tram-phim.onrender.com').replace(/\/+$/, '');

interface ChartData {
  label: string;
  value: number;
}

interface TopMovie {
  movieId: number;
  title: string;
  ticketsCount: number;
  revenue: number;
  revenuePercentage: number;
  posterUrl: string;
}

interface RevenueReport {
  totalRevenue: number;
  totalTickets: number;
  occupancyRate: number;
  chartData: ChartData[];
  topMovies: TopMovie[];
}

export function AdminRevenuePage() {
  const [timeFilter, setTimeFilter] = useState<'day' | 'week' | 'month'>('week');
  const [report, setReport] = useState<RevenueReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      try {
        const token = getStoredToken();
        const res = await fetch(`${baseUrl}/api/admin/revenue/report?period=${timeFilter}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setReport(data);
        }
      } catch (err) {
        console.error("Lỗi tải báo cáo doanh thu:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [timeFilter]);

  const formatMoney = (n: number) => {
    return n.toLocaleString('vi-VN') + 'đ';
  };

  // Tính giá trị cao nhất để scale biểu đồ
  const maxRevenue = Math.max(...(report?.chartData.map(d => d.value) || [1]), 1);

  return (
    <div className="bg-background text-on-surface min-h-screen font-body antialiased">
      <AdminHeader activeNav="revenue" />

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
              <span>Admin</span>
              <span className="material-symbols-outlined text-xs">chevron_right</span>
              <span className="text-primary font-medium">Báo cáo doanh thu</span>
            </nav>
            <h1 className="text-4xl font-extrabold text-on-surface tracking-tight leading-none font-headline">Báo cáo Doanh thu</h1>
            <p className="text-on-surface-variant mt-2">Tổng hợp và thống kê chi tiết tình hình tài chính thực tế của CineAura.</p>
          </div>
          
          {/* Time Segment Control */}
          <div className="bg-surface-container flex items-center p-1 rounded-xl shadow-inner">
            <button 
              onClick={() => setTimeFilter('day')}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${timeFilter === 'day' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Hôm nay
            </button>
            <button 
              onClick={() => setTimeFilter('week')}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${timeFilter === 'week' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Tuần này
            </button>
            <button 
              onClick={() => setTimeFilter('month')}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${timeFilter === 'month' ? 'bg-white text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              Tháng này
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] border border-blue-50/50 relative overflow-hidden group min-h-[160px]">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out" />
            <div className="relative">
              <span className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2 block">Tổng Doanh Thu</span>
              <h3 className="text-3xl font-black text-on-surface tracking-tight mb-2">
                {loading ? '...' : formatMoney(report?.totalRevenue || 0)}
              </h3>
              <div className="flex items-center gap-1 text-green-600 font-bold text-sm bg-green-50 w-fit px-2 py-0.5 rounded-full">
                <span className="material-symbols-outlined text-sm">payments</span>
                <span>Thực nhận</span>
              </div>
            </div>
          </div>
          
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] border border-purple-50/50 relative overflow-hidden group min-h-[160px]">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out" />
            <div className="relative">
              <span className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2 block">Vé đã bán</span>
              <h3 className="text-3xl font-black text-purple-700 tracking-tight mb-2">
                {loading ? '...' : (report?.totalTickets || 0).toLocaleString()}
              </h3>
              <span className="text-sm text-on-surface-variant font-medium">Lượt khách hàng</span>
            </div>
          </div>
          
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] border border-orange-50/50 relative overflow-hidden group min-h-[160px]">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out" />
            <div className="relative">
              <span className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2 block">Tỷ lệ lấp đầy</span>
              <h3 className="text-3xl font-black text-orange-600 tracking-tight mb-2">
                {loading ? '...' : (report?.occupancyRate || 0).toFixed(1)}%
              </h3>
              <div className="w-full bg-surface-container h-2 rounded-full mt-2 overflow-hidden">
                <div 
                  className="bg-orange-500 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${report?.occupancyRate || 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart & Top Movies Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-surface-container-lowest rounded-3xl p-6 shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)]">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold font-headline text-on-surface">Biểu đồ Doanh thu</h3>
              <div className="text-xs text-on-surface-variant italic">Theo {timeFilter === 'day' ? 'Hôm nay' : timeFilter === 'week' ? '7 ngày qua' : '30 ngày qua'}</div>
            </div>
            
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                 <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
              </div>
            ) : (
              <div className="h-64 flex items-end justify-between gap-1 px-2 border-b border-surface-container-highest pb-2 relative overflow-x-auto hide-scrollbar">
                {/* Background guides */}
                <div className="absolute w-full border-b border-dashed border-surface-container-high/30 bottom-[25%]" />
                <div className="absolute w-full border-b border-dashed border-surface-container-high/30 bottom-[50%]" />
                <div className="absolute w-full border-b border-dashed border-surface-container-high/30 bottom-[75%]" />
                
                {report?.chartData.map((data, idx) => (
                  <div key={idx} className="flex-1 min-w-[30px] flex flex-col items-center gap-2 group relative z-10">
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-inverse-on-surface text-[10px] px-2 py-1 rounded-lg pointer-events-none whitespace-nowrap">
                      {data.value.toLocaleString()}đ
                    </div>
                    <div 
                      className="w-full max-w-[40px] bg-gradient-to-t from-primary to-blue-300 rounded-t-xl hover:from-blue-600 hover:to-blue-400 transition-all duration-300 ease-out cursor-pointer" 
                      style={{ height: `${(data.value / maxRevenue) * 90 + 5}%` }} 
                    />
                    <span className="text-[10px] font-medium text-on-surface-variant mt-1">{data.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Movies List */}
          <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold font-headline text-on-surface italic">Phim HẤP DẪN NHẤT</h3>
            </div>
            
            {loading ? (
               <div className="py-20 flex justify-center">
                  <span className="material-symbols-outlined animate-spin text-primary">progress_activity</span>
               </div>
            ) : (
              <div className="space-y-6">
                {(report?.topMovies || []).map((movie, idx) => (
                  <div key={movie.movieId} className="group">
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex gap-3 items-center">
                        <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-black ${idx === 0 ? 'bg-amber-100 text-amber-700' : 'bg-primary/10 text-primary'}`}>
                          {idx + 1}
                        </div>
                        <span className="font-bold text-sm text-on-surface line-clamp-1 group-hover:text-primary transition-colors">{movie.title}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-black text-on-surface-variant block leading-none">{movie.ticketsCount} vé</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                       <div className="flex-1 bg-surface-container h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-700 ${idx === 0 ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-blue-500 to-primary'}`}
                          style={{ width: `${movie.revenuePercentage}%` }} 
                        />
                      </div>
                      <span className="text-[10px] font-bold text-on-surface-variant w-12 text-right">{movie.revenuePercentage}%</span>
                    </div>
                  </div>
                ))}
                {(!report?.topMovies || report.topMovies.length === 0) && (
                   <div className="py-12 text-center text-on-surface-variant text-sm">
                      Chưa có dữ liệu phim.
                   </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      
      <footer className="w-full py-12 border-t border-slate-200 dark:border-slate-800 bg-white mt-12">
        <div className="text-center text-xs text-slate-400">
          © 2026 CineAura Bright Admin Reporting System.
        </div>
      </footer>
    </div>
  );
}
