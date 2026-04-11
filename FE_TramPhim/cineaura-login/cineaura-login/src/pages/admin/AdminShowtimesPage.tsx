import { AdminHeader } from './AdminHeader';

const dates = [
  { id: 1, label: 'Hôm nay, 24 Th5', active: true },
  { id: 2, label: 'Thứ 7, 25 Th5', active: false },
  { id: 3, label: 'Chủ nhật, 26 Th5', active: false },
  { id: 4, label: 'Thứ 2, 27 Th5', active: false },
  { id: 5, label: 'Thứ 3, 28 Th5', active: false },
];

const roomsData = [
  {
    id: 1,
    name: 'Phòng 01 - IMAX',
    desc: 'Sức chứa: 240 chỗ ngồi • Màn hình 4K Dual Laser',
    status: 'Đang hoạt động',
    icon: 'theater_comedy',
    colorClass: 'text-[#0066FF]',
    bgIconClass: 'bg-[#0066FF]/10',
    statusBgClass: 'bg-primary-container/20 text-[#0066FF]',
    borderClass: 'border-[#0066FF]',
    tagBgClass: 'bg-[#0066FF]',
    showtimes: [
      { id: 1, type: 'IMAX 3D', title: 'Vương Triều Ánh Sáng', start: '08:30', end: '11:15', price: '145.000đ', fill: '98% lấp đầy', fillClass: 'text-on-surface-variant' },
      { id: 2, type: 'IMAX 2D', title: 'Giải Mã Tương Lai', start: '12:00', end: '14:30', price: '125.000đ', fill: '45% lấp đầy', fillClass: 'text-on-surface-variant' },
      { id: 3, type: 'IMAX 3D', title: 'Dune: Part Two', start: '15:30', end: '18:15', price: '165.000đ', fill: 'Hết vé', fillClass: 'text-on-surface-variant' },
    ],
    hoverClass: 'hover:text-[#0066FF]',
    hoverBgAdd: 'hover:bg-[#0066FF]/5',
  },
  {
    id: 2,
    name: 'Phòng 02 - Gold Class',
    desc: 'Sức chứa: 48 chỗ ngồi • Recliner Seats',
    status: 'VIP',
    icon: 'stars',
    colorClass: 'text-tertiary',
    bgIconClass: 'bg-tertiary/10',
    statusBgClass: 'bg-tertiary-container/20 text-tertiary',
    borderClass: 'border-tertiary',
    tagBgClass: 'bg-tertiary',
    showtimes: [
      { id: 4, type: 'Gold Class', title: 'Ký Ức Đêm Thu', start: '19:30', end: '21:45', price: '350.000đ', fill: 'Chỉ còn 4 ghế', fillClass: 'text-error' },
      { id: 5, type: 'Gold Class', title: 'Kung Fu Panda 4', start: '22:00', end: '23:45', price: '350.000đ', fill: '22 ghế trống', fillClass: 'text-on-surface-variant' },
    ],
    hoverClass: 'hover:text-tertiary',
    hoverBgAdd: 'hover:bg-tertiary/5',
  }
];

export function AdminShowtimesPage() {
  return (
    <div className="bg-background text-on-background min-h-screen font-body antialiased">
      {/* Top Navigation from AdminHeader */}
      <AdminHeader activeNav="showtimes" />

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
              <span>Admin</span>
              <span className="material-symbols-outlined text-xs">chevron_right</span>
              <span>Quản lý lịch chiếu</span>
            </nav>
            <h1 className="text-4xl font-headline font-extrabold tracking-tight text-on-background">Quản lý Suất chiếu</h1>
            <p className="text-on-surface-variant mt-1">Điều phối và tối ưu hóa thời gian hiển thị tại các phòng chiếu.</p>
          </div>
          <button className="flex items-center gap-2 px-6 py-3.5 bg-[#0066FF] text-white font-bold rounded-xl shadow-lg hover:brightness-110 transition-all active:scale-95">
            <span className="material-symbols-outlined">add_circle</span>
            <span>Thêm Suất Chiếu</span>
          </button>
        </div>

        {/* Filters Section */}
        <section className="mb-8 grid grid-cols-1 lg:grid-cols-4 gap-4 p-4 bg-surface-container-low rounded-2xl">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">Ngày chiếu</label>
            <div className="relative">
              <input 
                className="w-full pl-10 pr-4 py-3 bg-surface-container-lowest border-none rounded-xl focus:ring-2 focus:ring-[#0066FF]/20 text-on-surface font-medium outline-none" 
                type="date" 
                defaultValue="2024-05-24"
              />
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">calendar_today</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">Phòng chiếu</label>
            <div className="relative">
              <select className="w-full pl-10 pr-4 py-3 bg-surface-container-lowest border-none rounded-xl focus:ring-2 focus:ring-[#0066FF]/20 text-on-surface font-medium appearance-none outline-none cursor-pointer">
                <option>Tất cả phòng chiếu</option>
                <option>Phòng 01 - IMAX</option>
                <option>Phòng 02 - Gold Class</option>
                <option>Phòng 03 - Standard</option>
              </select>
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">meeting_room</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-1.5 lg:col-span-2">
            <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">Tìm kiếm phim</label>
            <div className="relative">
              <input 
                className="w-full pl-10 pr-4 py-3 bg-surface-container-lowest border-none rounded-xl focus:ring-2 focus:ring-[#0066FF]/20 text-on-surface font-medium outline-none" 
                placeholder="Nhập tên phim cần lọc..." 
                type="text"
              />
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">search</span>
            </div>
          </div>
        </section>

        {/* Date Tabs */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {dates.map((date) => (
            <button 
              key={date.id} 
              className={`whitespace-nowrap px-6 py-2.5 rounded-full font-semibold text-sm transition-colors ${
                date.active 
                ? 'bg-[#0066FF] text-white shadow-md' 
                : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
              }`}
            >
              {date.label}
            </button>
          ))}
        </div>

        {/* Showtime List Organized by Room */}
        <div className="space-y-8">
          {roomsData.map((room) => (
            <div key={room.id} className="bg-surface-container-lowest rounded-3xl overflow-hidden border border-outline-variant/10 shadow-sm">
              <div className="px-8 py-5 bg-surface-container flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl ${room.bgIconClass} flex items-center justify-center ${room.colorClass}`}>
                    <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{room.icon}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight">{room.name}</h3>
                    <span className="text-xs text-on-surface-variant font-medium">{room.desc}</span>
                  </div>
                </div>
                <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase ${room.statusBgClass}`}>
                  {room.status}
                </span>
              </div>
              
              <div className="p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {/* Showtime Cards */}
                  {room.showtimes.map((st) => (
                    <div key={st.id} className={`p-5 rounded-2xl border-l-[4px] ${room.borderClass} bg-surface-container-low hover:bg-surface-container-high transition-all cursor-pointer group`}>
                      <div className="flex justify-between items-start mb-3">
                        <span className={`text-[10px] font-black text-white px-2 py-0.5 rounded uppercase ${room.tagBgClass}`}>{st.type}</span>
                        <span className={`material-symbols-outlined text-on-surface-variant ${room.hoverClass}`}>more_vert</span>
                      </div>
                      <h4 className="font-bold text-on-background line-clamp-1 mb-2">{st.title}</h4>
                      <div className={`flex items-center gap-2 text-sm font-semibold mb-4 ${room.colorClass}`}>
                        <span className="material-symbols-outlined text-sm">schedule</span>
                        <span>{st.start}</span>
                        <span className="material-symbols-outlined text-xs">arrow_forward</span>
                        <span>{st.end}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-on-surface">{st.price}</span>
                        <span className={`text-[10px] font-bold ${st.fillClass}`}>{st.fill}</span>
                      </div>
                    </div>
                  ))}
                  
                  {/* Add Button */}
                  <div className={`flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/30 rounded-2xl p-5 transition-all cursor-pointer group min-h-[140px] ${room.hoverBgAdd}`}>
                    <span className={`material-symbols-outlined text-outline-variant mb-1 ${room.hoverClass}`}>add_circle</span>
                    <span className={`text-xs font-bold text-on-surface-variant ${room.hoverClass}`}>Thêm suất chiếu</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Site Footer */}
      <footer className="w-full py-12 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <div className="text-lg font-bold text-slate-900 dark:text-white font-headline">CineAura Bright</div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Hệ thống quản lý rạp chiếu phim hàng đầu, mang lại ánh hào quang của sự thuần khiết cho mọi trải nghiệm điện ảnh.</p>
          </div>
          <div className="flex flex-col gap-3 font-body text-sm">
            <span className="font-bold text-slate-900 dark:text-white mb-2">Hệ thống</span>
            <a className="text-slate-500 dark:text-slate-400 hover:text-blue-600 underline-offset-4 hover:underline transition-all" href="#">Báo cáo doanh thu</a>
            <a className="text-slate-500 dark:text-slate-400 hover:text-blue-600 underline-offset-4 hover:underline transition-all" href="#">Thiết lập hệ thống</a>
          </div>
          <div className="flex flex-col gap-3 font-body text-sm">
            <span className="font-bold text-slate-900 dark:text-white mb-2">Phát triển</span>
            <a className="text-slate-500 dark:text-slate-400 hover:text-blue-600 underline-offset-4 hover:underline transition-all" href="#">Chăm sóc khách hàng</a>
            <a className="text-slate-500 dark:text-slate-400 hover:text-blue-600 underline-offset-4 hover:underline transition-all" href="#">Chính sách bảo mật</a>
          </div>
          <div className="space-y-4">
            <span className="font-bold text-slate-900 dark:text-white">Liên hệ</span>
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                <span className="material-symbols-outlined text-base">share</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors">
                <span className="material-symbols-outlined text-base">mail</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 text-center text-xs text-slate-400 border-t border-slate-200/50 pt-6">
          © 2024 CineAura Bright. Hào quang của sự thuần khiết.
        </div>
      </footer>
    </div>
  );
}
