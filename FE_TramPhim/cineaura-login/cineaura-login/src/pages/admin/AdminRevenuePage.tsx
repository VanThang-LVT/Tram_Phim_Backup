import { useState } from 'react';
import { AdminHeader } from './AdminHeader';

// ===== MOCK DATA ĐỂ TRÌNH DIỄN =====
const kpiData = {
  day: {
    revenue: '45.200.000đ',
    tickets: 856,
    occupancy: '68%',
    growth: '+12.5%',
    chartData: [20, 35, 45, 60, 40, 85, 100, 75, 50, 30, 45, 60], // 12 mốc giờ
    labels: ['8h', '9h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h', '18h', '19h']
  },
  week: {
    revenue: '320.500.000đ',
    tickets: 5430,
    occupancy: '72%',
    growth: '+8.2%',
    chartData: [40, 35, 50, 60, 85, 100, 95], // 7 ngày
    labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
  },
  month: {
    revenue: '1.450.000.000đ',
    tickets: 24500,
    occupancy: '75%',
    growth: '+15.4%',
    chartData: [45, 55, 60, 65, 70, 60, 85, 90, 80, 75, 95, 100], // 4 tuần hoăc 12 tháng (mô phỏng)
    labels: ['W1', 'W2', 'W3', 'W4', 'W1', 'W2', 'W3', 'W4', 'W1', 'W2', 'W3', 'W4']
  }
};

const topMovies = [
  { id: 1, title: 'Vương Triều Ánh Sáng', tickets: '12,500', revenue: '540M', percent: 85 },
  { id: 2, title: 'Ký Ức Đêm Thu', tickets: '8,300', revenue: '320M', percent: 65 },
  { id: 3, title: 'Giải Mã Tương Lai', tickets: '6,450', revenue: '280M', percent: 45 },
  { id: 4, title: 'Kung Fu Panda 4', tickets: '5,100', revenue: '210M', percent: 30 }
];

export function AdminRevenuePage() {
  const [timeFilter, setTimeFilter] = useState<'day' | 'week' | 'month'>('week');
  const currentData = kpiData[timeFilter];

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
            <p className="text-on-surface-variant mt-2">Tổng hợp và thống kê chi tiết tình hình tài chính của hệ thống CineAura.</p>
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
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] border border-blue-50/50 relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out" />
            <div className="relative">
              <span className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2 block">Tổng Doanh Thu</span>
              <h3 className="text-3xl font-black text-on-surface tracking-tight mb-2">{currentData.revenue}</h3>
              <div className="flex items-center gap-1 text-green-600 font-bold text-sm bg-green-50 w-fit px-2 py-0.5 rounded-full">
                <span className="material-symbols-outlined text-sm">trending_up</span>
                <span>{currentData.growth}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] border border-purple-50/50 relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out" />
            <div className="relative">
              <span className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2 block">Vé đã bán</span>
              <h3 className="text-3xl font-black text-purple-700 tracking-tight mb-2">{currentData.tickets.toLocaleString()}</h3>
              <span className="text-sm text-on-surface-variant font-medium">Lượt khách hàng</span>
            </div>
          </div>
          
          <div className="bg-surface-container-lowest p-6 rounded-3xl shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] border border-orange-50/50 relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-orange-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out" />
            <div className="relative">
              <span className="text-sm font-bold text-on-surface-variant uppercase tracking-wider mb-2 block">Tỷ lệ lấp đầy</span>
              <h3 className="text-3xl font-black text-orange-600 tracking-tight mb-2">{currentData.occupancy}</h3>
              <div className="w-full bg-surface-container h-2 rounded-full mt-2 overflow-hidden">
                <div className="bg-orange-500 h-full rounded-full" style={{ width: currentData.occupancy }}></div>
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
              <button className="text-primary bg-primary/5 hover:bg-primary/10 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
                <span className="material-symbols-outlined text-sm">download</span>
                Xuất báo cáo
              </button>
            </div>
            
            {/* CSS Bar Chart Simulation */}
            <div className="h-64 flex items-end justify-between gap-2 px-2 border-b border-surface-container-highest pb-2 relative">
              {/* Background guides */}
              <div className="absolute w-full border-b border-dashed border-surface-container-highest bottom-[25%]" />
              <div className="absolute w-full border-b border-dashed border-surface-container-highest bottom-[50%]" />
              <div className="absolute w-full border-b border-dashed border-surface-container-highest bottom-[75%]" />
              
              {currentData.chartData.map((val, idx) => (
                <div key={idx} className="w-full flex flex-col items-center gap-2 group relative z-10">
                  {/* Tooltip on hover */}
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-inverse-on-surface text-xs font-bold px-3 py-1 rounded-lg pointer-events-none whitespace-nowrap">
                    {val}% Target
                  </div>
                  <div 
                    className="w-full max-w-[40px] bg-gradient-to-t from-primary to-blue-300 rounded-t-xl hover:from-blue-600 hover:to-blue-400 transition-all duration-300 ease-out cursor-pointer" 
                    style={{ height: `${val}%`, minHeight: '10%' }}
                  />
                  <span className="text-xs font-medium text-on-surface-variant mt-1">{currentData.labels[idx]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Movies List */}
          <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold font-headline text-on-surface">Phim HOT {timeFilter === 'day' ? 'Hôm nay' : timeFilter === 'week' ? 'Tuần này' : 'Tháng này'}</h3>
            </div>
            <div className="space-y-6">
              {topMovies.map((movie, idx) => (
                <div key={movie.id} className="">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex gap-3 items-center">
                      <div className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center text-xs font-black">
                        {idx + 1}
                      </div>
                      <span className="font-bold text-sm text-on-surface line-clamp-1">{movie.title}</span>
                    </div>
                    <span className="text-xs font-black text-on-surface-variant font-mono">{movie.revenue}</span>
                  </div>
                  <div className="w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-primary h-full rounded-full" 
                      style={{ width: `${movie.percent}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-3 border-2 border-surface-container hover:border-primary/30 text-on-surface-variant hover:text-primary font-bold rounded-xl text-sm transition-all focus:ring-4 focus:ring-primary/10">
              Xem tất cả phim
            </button>
          </div>
        </div>
      </main>
      
      {/* Footer Area reused */}
      <footer className="w-full py-12 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 mt-12">
        <div className="text-center text-xs text-slate-400">
          © 2024 CineAura Bright Admin Panel.
        </div>
      </footer>
    </div>
  );
}
