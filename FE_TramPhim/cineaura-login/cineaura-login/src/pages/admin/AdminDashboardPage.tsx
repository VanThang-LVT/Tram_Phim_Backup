import { AdminHeader } from './AdminHeader';

const POSTER_IMAGES = {
  rank1:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD7eQEw90DzvDzyYknSCNqwf_K8uIEjZqHvgnNgLZvr-9PowSfA1Tq4LlXZ1SmSbsNzapEvZ3Mo6jSTF2td4hzOEVLgYA4-fcDyUndXN0-D1S_8HEJyI8jgnzyAwobv_QsDYFWTYPwGr2aCJRB9kAbmRBeo6Een1k-MCMxvyOmXNbHHdnmiQbb-GZJUbxe9QJAiERK-ENlF42FcO-jPbrGb3SL2uy0yOyaPv1yXkWqVXlDwcmvOobA3UtEEG_sB8cIyzUtGZmHR7o42',
  rank2:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAFm4QV7Von9tkqFSAKXE9oqotbrmTBVlgjdY75iCY8WEuHtyTqJ_6a5y1PnRaU4ZtVBeQf9gv7U0WsJU64x5mXLvi1l2iIMTfyqY5sYfcb8J-vzY_mg4TgwW8xWlvNhEDk-21UNmnDxV-ipsyAk_GYeu147A4rGUnBbdXOVJJHCgSQH4Nq0OMuiPVwps-Tb7Ft4ZHmtIzpnuuTYSMlTWNvqPmyUHoD7n5aAbzYAM4XsrV5NNBDjqjr5DMFByGSzeks1g__bT9MZuLi',
  rank3:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAvXrlyvBJDFbZo86OEzjWHWebxjCtTBeLxxAeOc_u1q_hK66FVRhf1QJqbeIhPRNqwWKApCBtgZ7p7iJz0du-jtw-oI82MO_HC79TaZei-ERS5PNMuSvbBrKnpExkhBdqt4hj40TNM2lQUxwwrWANJbzed9DZzl1nMQjdKlmyRtULYrB2lK9h1xZ1dazU31Ml__K1CQEVwsKgJVQuH98zOoV_Ohx7gd5F4NeWOpVhtw--pRrovwumxq8ViLAaYFM1u5nfIT6X3NpZi',
} as const;

const BAR_HEIGHTS = ['45%', '65%', '55%', '85%', '40%', '95%', '75%'] as const;
const BAR_TOOLTIPS = ['120tr', '180tr', '150tr', '240tr', '110tr', '280tr', '210tr'] as const;
const WEEK_LABELS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'] as const;

const BOOKINGS = [
  {
    id: '#CA-8291',
    initials: 'NM',
    avatarClass: 'bg-blue-100 text-blue-600',
    customer: 'Nguyễn Minh',
    movie: 'Vương Triều Ánh Sáng',
    showtime: '19:30, 15/10/24',
    total: '185,000đ',
    status: 'paid' as const,
  },
  {
    id: '#CA-8290',
    initials: 'TL',
    avatarClass: 'bg-purple-100 text-purple-600',
    customer: 'Trần Lan',
    movie: 'Ký Ức Đêm Thu',
    showtime: '20:15, 15/10/24',
    total: '210,000đ',
    status: 'pending' as const,
  },
  {
    id: '#CA-8289',
    initials: 'PH',
    avatarClass: 'bg-emerald-100 text-emerald-600',
    customer: 'Phạm Hùng',
    movie: 'Giải Mã Tương Lai',
    showtime: '18:00, 15/10/24',
    total: '145,000đ',
    status: 'paid' as const,
  },
  {
    id: '#CA-8288',
    initials: 'LD',
    avatarClass: 'bg-amber-100 text-amber-600',
    customer: 'Lê Dung',
    movie: 'Vương Triều Ánh Sáng',
    showtime: '19:30, 15/10/24',
    total: '370,000đ',
    status: 'cancelled' as const,
  },
];

function StatusBadge({ status }: { status: 'paid' | 'pending' | 'cancelled' }) {
  if (status === 'paid') {
    return (
      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">Đã thanh toán</span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">Đang xử lý</span>
    );
  }
  return <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">Đã hủy</span>;
}

export function AdminDashboardPage() {
  return (
    <div className="bg-surface font-body text-on-surface min-h-screen selection:bg-primary-container selection:text-on-primary-container antialiased">
      <AdminHeader activeNav="overview" />

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-headline font-extrabold tracking-tight text-on-background">
              Chào buổi sáng, Admin
            </h1>
            <p className="text-on-surface-variant mt-1">
              Dưới đây là tình hình kinh doanh của CineAura hôm nay.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              className="px-5 py-2.5 bg-surface-container-low text-on-surface font-semibold rounded-xl hover:bg-surface-container-high transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              Xuất báo cáo
            </button>
            <button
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
              <h2 className="text-3xl font-headline font-black text-on-surface">1,284,500K</h2>
              <div className="mt-4 flex items-center gap-2 text-green-600 text-sm font-bold bg-green-50 w-fit px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-xs">trending_up</span>
                +12.5%
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-7xl text-secondary">confirmation_number</span>
            </div>
            <div className="relative z-10">
              <p className="text-on-surface-variant font-medium mb-1">Tổng lượt đặt vé</p>
              <h2 className="text-3xl font-headline font-black text-on-surface">14,209</h2>
              <div className="mt-4 flex items-center gap-2 text-green-600 text-sm font-bold bg-green-50 w-fit px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-xs">trending_up</span>
                +8.2%
              </div>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-7xl text-tertiary">movie</span>
            </div>
            <div className="relative z-10">
              <p className="text-on-surface-variant font-medium mb-1">Phim đang chiếu</p>
              <h2 className="text-3xl font-headline font-black text-on-surface">24</h2>
              <div className="mt-4 flex items-center gap-2 text-on-surface-variant text-sm font-medium bg-surface-container w-fit px-2 py-1 rounded-lg">
                <span className="material-symbols-outlined text-xs">schedule</span>
                Không thay đổi
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-surface-container-lowest p-8 rounded-3xl">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-headline font-bold text-on-surface">Xu hướng doanh thu</h3>
              <select
                className="bg-surface-container-low border-none rounded-xl text-sm font-medium focus:ring-primary"
                aria-label="Khoảng thời gian biểu đồ"
              >
                <option>7 ngày qua</option>
                <option>30 ngày qua</option>
                <option>Theo quý</option>
              </select>
            </div>
            <div className="h-64 flex items-end justify-between gap-2 relative">
              <div className="w-full flex items-end justify-between gap-4 h-full pt-8">
                {BAR_HEIGHTS.map((height, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-lg relative group transition-all ${
                      i === BAR_HEIGHTS.length - 1
                        ? 'bg-primary hover:brightness-110'
                        : 'bg-primary/20 hover:bg-primary/40'
                    }`}
                    style={{ height }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-on-surface text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {BAR_TOOLTIPS[i]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between mt-4 text-xs font-medium text-on-surface-variant px-1">
              {WEEK_LABELS.map((label) => (
                <span key={label} className={label === 'Chủ nhật' ? 'text-primary font-bold' : undefined}>
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest p-8 rounded-3xl">
            <h3 className="text-xl font-headline font-bold text-on-surface mb-6">Phim ăn khách nhất</h3>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-surface-container-high rounded-xl overflow-hidden shrink-0">
                  <img
                    className="w-full h-full object-cover"
                    alt="Poster phim Vương Triều Ánh Sáng"
                    src={POSTER_IMAGES.rank1}
                    referrerPolicy="no-referrer"
                    decoding="async"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-on-surface leading-tight">Vương Triều Ánh Sáng</p>
                  <p className="text-xs text-on-surface-variant">420.5tr VND</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">Hạng 1</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-surface-container-high rounded-xl overflow-hidden shrink-0">
                  <img
                    className="w-full h-full object-cover"
                    alt="Poster phim Ký Ức Đêm Thu"
                    src={POSTER_IMAGES.rank2}
                    referrerPolicy="no-referrer"
                    decoding="async"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-on-surface leading-tight">Ký Ức Đêm Thu</p>
                  <p className="text-xs text-on-surface-variant">385.2tr VND</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-on-surface-variant bg-surface-container px-2 py-1 rounded-full">
                    Hạng 2
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-surface-container-high rounded-xl overflow-hidden shrink-0">
                  <img
                    className="w-full h-full object-cover"
                    alt="Poster phim Giải Mã Tương Lai"
                    src={POSTER_IMAGES.rank3}
                    referrerPolicy="no-referrer"
                    decoding="async"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-on-surface leading-tight">Giải Mã Tương Lai</p>
                  <p className="text-xs text-on-surface-variant">310.8tr VND</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-xs font-bold text-on-surface-variant bg-surface-container px-2 py-1 rounded-full">
                    Hạng 3
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className="w-full mt-8 py-3 text-sm font-bold text-primary hover:bg-primary/5 rounded-xl transition-all"
            >
              Xem tất cả bảng xếp hạng
            </button>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-8 rounded-3xl overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
            <h3 className="text-xl font-headline font-bold text-on-surface">Hoạt động đặt vé gần đây</h3>
            <div className="relative w-full sm:w-auto">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg pointer-events-none">
                search
              </span>
              <input
                className="w-full sm:w-64 pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-xl text-sm focus:ring-primary focus:bg-white transition-all"
                placeholder="Tìm mã đặt vé..."
                type="search"
                aria-label="Tìm mã đặt vé"
              />
            </div>
          </div>
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full text-left min-w-[640px]">
              <thead>
                <tr className="text-on-surface-variant text-sm font-bold border-b border-surface-container-low">
                  <th className="pb-4">Mã vé</th>
                  <th className="pb-4">Khách hàng</th>
                  <th className="pb-4">Phim</th>
                  <th className="pb-4">Suất chiếu</th>
                  <th className="pb-4">Tổng tiền</th>
                  <th className="pb-4">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low">
                {BOOKINGS.map((row) => (
                  <tr key={row.id} className="hover:bg-surface-container-low/30 transition-colors">
                    <td className="py-5 font-medium text-sm text-on-surface">{row.id}</td>
                    <td className="py-5">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${row.avatarClass}`}
                        >
                          {row.initials}
                        </div>
                        <span className="text-sm font-medium">{row.customer}</span>
                      </div>
                    </td>
                    <td className="py-5 text-sm">{row.movie}</td>
                    <td className="py-5 text-sm text-on-surface-variant">{row.showtime}</td>
                    <td className="py-5 text-sm font-bold">{row.total}</td>
                    <td className="py-5">
                      <StatusBadge status={row.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <p className="text-sm text-on-surface-variant">Hiển thị 4 trong số 14,209 lượt đặt vé</p>
            <div className="flex gap-2 justify-center sm:justify-end">
              <button
                type="button"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all"
                aria-label="Trang trước"
              >
                <span className="material-symbols-outlined text-lg">chevron_left</span>
              </button>
              <button
                type="button"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white font-bold"
              >
                1
              </button>
              <button
                type="button"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all"
              >
                2
              </button>
              <button
                type="button"
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high transition-all"
                aria-label="Trang sau"
              >
                <span className="material-symbols-outlined text-lg">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-50 dark:bg-slate-950 w-full py-12 border-t border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <span className="text-lg font-bold text-slate-900 dark:text-white">CineAura Bright</span>
            <p className="text-slate-500 dark:text-slate-400 font-body text-sm leading-relaxed">
              Nền tảng quản trị hiệu quả trong vận hành rạp chiếu.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Hệ thống</h4>
            <ul className="space-y-2 font-body text-sm">
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Báo cáo doanh thu
                </a>
              </li>
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Quản lý nhân sự
                </a>
              </li>
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Thiết lập hệ thống
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Hỗ trợ</h4>
            <ul className="space-y-2 font-body text-sm">
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Hướng dẫn sử dụng
                </a>
              </li>
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Chăm sóc khách hàng
                </a>
              </li>
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Báo cáo lỗi
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 dark:text-white mb-4">Pháp lý</h4>
            <ul className="space-y-2 font-body text-sm">
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Điều khoản sử dụng
                </a>
              </li>
              <li>
                <a
                  className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all duration-200"
                  href="#"
                >
                  Chính sách bảo mật
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-slate-500 dark:text-slate-400 font-body text-sm">
            © 2026 CineAura Bright. Hào quang của sự thuần khiết.
          </p>
        </div>
      </footer>
    </div>
  );
}
