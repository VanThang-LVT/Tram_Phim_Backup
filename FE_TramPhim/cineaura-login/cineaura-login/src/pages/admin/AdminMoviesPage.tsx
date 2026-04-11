import { AdminHeader } from './AdminHeader';

const mockMovies = [
  {
    id: 1,
    title: 'Vương Triều Ánh Sáng',
    poster: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCrebZ6Ff3Jz7TrzymS1h8IoARmBTnBoJVL9rpXiFqz378wClHPNXAPR8j93qTNO9p5xqEwyecvDVv3cg-WmO20uvQ2uReKjM43-vkYlfbyqR9Q7Trgj_wmYK_DzAV4buxWiOemSz-ejxRjf9xAZBcjTDAJiJiByXrYO38vzNW6LWHuDn5DPUGbURumO9q_y5m8zbEQoF3D5diA0KgcCh5ZEKmj8nJpgME8Y9nKehdiox5VgVXCRkOISH_R9DFSauBYLknc19bniD9o',
    duration: '124p',
    director: 'Nguyễn Anh Dũng',
    tags: [
      { label: 'Hành động', class: 'bg-primary/5 text-primary border-primary/10' },
      { label: 'Kịch tính', class: 'bg-tertiary/5 text-tertiary border-tertiary/10' },
    ],
    date: '15/10/2023',
  },
  {
    id: 2,
    title: 'Ký Ức Đêm Thu',
    poster: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB4AK_IyODchzT4QjZca2yTggxe2g_VpiyuaUhcvTjxuB9OWNZbiGmJcZwBQDh1yzyO4kx09GMu_fCir1eFGW9Jr1Xw42I1muXGT76QNYaaQvcE1hojnlwbnoj9NIlMfvNuSkeT9fNzP2E4kdm4E4tvG6Vi_nr6qen8eCNtv5ubnq9Dh33HBaPKuQWAsv4OKIIDATTnWoYB6p9PE6TfC3XYAG9f1c_SEholLsyQZ04xksFidc9KYW9_2Ta4_LYco2WFuynKttO-HOzx',
    duration: '105p',
    director: 'Trần Minh Tâm',
    tags: [
      { label: 'Tình cảm', class: 'bg-tertiary/5 text-tertiary border-tertiary/10' },
    ],
    date: '22/10/2023',
  },
  {
    id: 3,
    title: 'Giải Mã Tương Lai',
    poster: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnii0MXq9OnEieV5pCPqB23LNiCcDejy_N3FErSkDgmjx0d8Mk0vI_AGZCmFlfeo5X81xI8oERHEV9QBGnNXolXDM7OPZrLki3H6g9xE37S1Grkfc9RTOds3EghaTZkW7rI4VQxyVezDl20pkbnWxst7vBTMODQoay5B0EAHss_vnObW-aUHeto6xOUOI_VLZBqnnjk3u2P0xdc5RNvxufNX33VMOOI5RkMkXZJhaINmwgZadpREC_lX9vJUNnHayVQpVpqLskLsuH',
    duration: '98p',
    director: 'Lê Hoàng Nam',
    tags: [
      { label: 'Kinh dị', class: 'bg-error/5 text-error border-error/10' },
      { label: 'Bí ẩn', class: 'bg-primary/5 text-primary border-primary/10' },
    ],
    date: '30/10/2023',
  }
];

export function AdminMoviesPage() {
  return (
    <div className="bg-background text-on-surface min-h-screen font-body antialiased">
      {/* Top Navigation from AdminHeader */}
      <AdminHeader activeNav="movies" />

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        <div className="space-y-8">
          {/* Page Title & Main Action */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
                <span>Admin</span>
                <span className="material-symbols-outlined text-xs">chevron_right</span>
                <span className="text-primary font-medium">Movies</span>
              </nav>
              <h1 className="text-4xl font-extrabold text-on-surface tracking-tight leading-none font-headline">Quản lý Phim</h1>
            </div>
            <button className="bg-primary hover:bg-primary-dim text-on-primary px-6 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">add_circle</span>
              Thêm Phim Mới
            </button>
          </div>

          {/* Filters & Search Bento Area */}
          <div className="bg-surface-container-lowest rounded-3xl p-6 flex flex-wrap items-center gap-4 shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)]">
            <div className="flex-1 min-w-[300px] relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input 
                className="w-full pl-12 pr-4 py-4 bg-surface-container-low rounded-2xl border-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm outline-none" 
                placeholder="Tìm tên phim hoặc đạo diễn..." 
                type="text"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <select className="appearance-none pl-5 pr-12 py-4 bg-surface-container-low rounded-2xl border-none text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none cursor-pointer">
                  <option>Thể loại: Tất cả</option>
                  <option>Hành động</option>
                  <option>Tình cảm</option>
                  <option>Kinh dị</option>
                  <option>Hoạt hình</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
              </div>
              <div className="relative">
                <select className="appearance-none pl-5 pr-12 py-4 bg-surface-container-low rounded-2xl border-none text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none cursor-pointer">
                  <option>Sắp xếp: Mới nhất</option>
                  <option>A -{'>'} Z</option>
                  <option>Thời lượng</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">sort</span>
              </div>
              <button className="p-4 bg-surface-container-high hover:bg-surface-container-highest rounded-2xl transition-colors">
                <span className="material-symbols-outlined">tune</span>
              </button>
            </div>
          </div>

          {/* Movie Data Table */}
          <div className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-surface-container-low/50">
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Poster & Tên Phim</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Đạo Diễn</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Thể Loại</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Ngày Khởi Chiếu</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {mockMovies.map((movie) => (
                  <tr key={movie.id} className="hover:bg-surface-container-low/30 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-24 rounded-xl overflow-hidden bg-slate-200 flex-shrink-0">
                          <img alt={`Poster ${movie.title}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src={movie.poster} />
                        </div>
                        <div>
                          <div className="font-bold text-on-surface text-lg">{movie.title}</div>
                          <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant/70 mt-1">
                            <span className="material-symbols-outlined text-sm">schedule</span>
                            {movie.duration}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-sm font-medium">{movie.director}</span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-2">
                        {movie.tags.map((tag, idx) => (
                          <span key={idx} className={`px-3 py-1 text-[10px] font-bold rounded-full border uppercase tracking-tighter ${tag.class}`}>
                            {tag.label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm">
                      {movie.date}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors">
                          <span className="material-symbols-outlined">edit</span>
                        </button>
                        <button className="p-2 hover:bg-error/10 text-error rounded-lg transition-colors">
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Stats & Pagination */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-4">
            <div className="flex gap-8">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">Tổng số phim</span>
                <span className="text-2xl font-black text-on-surface">42</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">Phim đang chiếu</span>
                <span className="text-2xl font-black text-primary">12</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors">
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white font-bold">1</button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-lowest hover:bg-surface-container-low transition-colors font-semibold shadow-sm">2</button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-lowest hover:bg-surface-container-low transition-colors font-semibold shadow-sm">3</button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors">
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Site Footer */}
      <footer className="w-full py-12 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <div className="text-lg font-bold text-slate-900 dark:text-white font-headline">CineAura Bright</div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Hệ thống quản lý rạp chiếu phim hàng đầu, mang lại ánh hào quang của sự thuần khiết cho mọi trải nghiệm điện ảnh.</p>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-slate-900 dark:text-white mb-2">Hệ thống</span>
            <a className="text-slate-500 dark:text-slate-400 hover:text-blue-600 underline-offset-4 hover:underline transition-all" href="#">Báo cáo doanh thu</a>
            <a className="text-slate-500 dark:text-slate-400 hover:text-blue-600 underline-offset-4 hover:underline transition-all" href="#">Thiết lập hệ thống</a>
          </div>
          <div className="flex flex-col gap-3 text-sm">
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
