import { Link } from 'react-router-dom';

export type AdminNavId = 'overview' | 'movies' | 'showtimes' | 'cinemas' | 'revenue';

type Props = { activeNav: AdminNavId };

function navClass(active: boolean) {
  const base = 'py-1 transition-colors';
  return active
    ? `${base} text-blue-600 dark:text-blue-400 font-bold border-b-2 border-blue-600`
    : `${base} text-slate-600 dark:text-slate-400 hover:text-blue-500`;
}

export function AdminHeader({ activeNav }: Props) {
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-sm">
      <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto font-headline tracking-tight">
        <div className="flex items-center gap-8">
          <Link
            to="/admin"
            className="text-2xl font-black text-blue-600 dark:text-blue-500 tracking-tighter hover:opacity-90"
          >
            CineAura Bright
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/admin" className={navClass(activeNav === 'overview')}>
              Tổng quan
            </Link>
            <Link to="/admin/phim" className={navClass(activeNav === 'movies')}>
              Phim
            </Link>
            <Link to="/admin/suat-chieu" className={navClass(activeNav === 'showtimes')}>
              Suất chiếu
            </Link>
            <Link to="/admin/rap" className={navClass(activeNav === 'cinemas')}>
              Rạp
            </Link>
            <Link to="/admin/doanh-thu" className={navClass(activeNav === 'revenue')}>
              Doanh thu
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="p-2 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all"
            aria-label="Thông báo"
          >
            <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
          </button>
          <div className="flex items-center gap-3 pl-4 border-l border-surface-container">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-on-surface">Admin Aura</p>
              <p className="text-xs text-on-surface-variant">Quản trị viên</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container font-bold">
              A
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
