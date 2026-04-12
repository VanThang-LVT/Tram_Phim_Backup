import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LoginResponse } from '../api/auth';
import { fetchShowtimes, type ShowtimeResponse } from '../api/showtimes';
import { clearSession, getStoredSession } from '../auth/session';

const POSTER_FALLBACK =
  'https://placehold.co/480x720/eef1f4/595c5e?text=Tram+Phim&font=source-sans-pro';

function formatIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function ShowtimePage() {
  const [user, setUser] = useState<LoginResponse | null>(() => getStoredSession());
  const [allShowtimes, setAllShowtimes] = useState<ShowtimeResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Generate 7 days starting from today
  const dateOptions = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, []);

  const [selectedDate, setSelectedDate] = useState(dateOptions[0]);

  useEffect(() => {
    function sync() {
      setUser(getStoredSession());
    }
    window.addEventListener('storage', sync);
    window.addEventListener('cineaura-session', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('cineaura-session', sync);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await fetchShowtimes();
        if (!cancelled) setAllShowtimes(data);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Không tải được lịch chiếu');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredByDate = useMemo(() => {
    const iso = formatIsoDate(selectedDate);
    return allShowtimes.filter((s) => s.showDate === iso);
  }, [allShowtimes, selectedDate]);

  // Group showtimes by Movie
  const moviesWithShowtimes = useMemo(() => {
    const map = new Map<number, { title: string; poster: string; slots: ShowtimeResponse[] }>();
    for (const s of filteredByDate) {
      if (!map.has(s.movieId)) {
        map.set(s.movieId, {
          title: s.movieTitle,
          poster: s.posterUrl || POSTER_FALLBACK,
          slots: [],
        });
      }
      map.get(s.movieId)!.slots.push(s);
    }
    return [...map.entries()].map(([id, data]) => ({ id, ...data }));
  }, [filteredByDate]);

  const handleLogout = useCallback(() => {
    clearSession();
    setUser(null);
    window.dispatchEvent(new Event('cineaura-session'));
  }, []);

  const displayName = user?.full_name?.trim() || user?.email || 'Thành viên';

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen antialiased">
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="flex justify-between items-center px-8 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-8">
            <Link className="text-2xl font-black text-blue-600 tracking-tighter font-headline" to="/">
              Trạm Phim
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link className="text-slate-600 font-medium font-headline hover:text-blue-500 transition-colors" to="/">
                Trang chủ
              </Link>
              <Link className="text-blue-600 font-bold border-b-2 border-blue-600 font-headline" to="/lich-chieu">
                Lịch chiếu
              </Link>
              <Link className="text-slate-600 font-medium font-headline hover:text-blue-500 transition-colors" to="/phim">
                Phim
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <Link to="/ho-so" className="text-sm font-medium text-slate-700 hidden sm:block">
                  Xin chào, <span className="font-bold">{displayName}</span>
                </Link>
                <button onClick={handleLogout} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                  <span className="material-symbols-outlined text-xl">logout</span>
                </button>
              </div>
            ) : (
              <Link to="/login" className="bg-primary text-white px-6 py-2 rounded-full font-bold text-sm hover:bg-primary-dim transition-colors">
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-20">
        <header className="bg-surface-container-lowest border-b border-surface-container-high py-12 px-8 mb-8">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tighter text-on-background">
                Lịch Chiếu <span className="text-primary">Toàn Quốc</span>
              </h1>
              <p className="text-on-surface-variant font-medium text-lg">
                Chọn ngày và rạp để tìm suất chiếu phù hợp nhất với bạn.
              </p>
            </div>

            {/* Date Selection Tabs */}
            <div className="flex gap-3 overflow-x-auto hide-scrollbar py-2">
              {dateOptions.map((d) => {
                const active = formatIsoDate(d) === formatIsoDate(selectedDate);
                const wd = d.toLocaleDateString('vi-VN', { weekday: 'short' });
                const day = d.getDate();
                const month = d.getMonth() + 1;
                return (
                  <button
                    key={d.toISOString()}
                    onClick={() => setSelectedDate(d)}
                    className={`flex flex-col items-center justify-center min-w-[90px] h-[5.5rem] rounded-2xl transition-all ${
                      active
                        ? 'bg-primary text-on-primary shadow-xl shadow-primary/25 border-primary scale-105 z-10'
                        : 'bg-white text-on-background border border-surface-container-high hover:border-primary/30 hover:bg-primary/5'
                    }`}
                  >
                    <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${active ? 'opacity-80' : 'text-slate-400'}`}>
                      {wd}
                    </span>
                    <span className="text-2xl font-black leading-none">{day}</span>
                    <span className="text-[11px] font-bold opacity-70 mt-1">tháng {month}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <section className="max-w-7xl mx-auto px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 text-primary">
              <span className="material-symbols-outlined text-4xl animate-spin mb-4">progress_activity</span>
              <p className="text-on-surface-variant font-medium">Đang tải lịch chiếu...</p>
            </div>
          ) : error ? (
            <div className="bg-error-container/10 border border-error/20 rounded-3xl p-12 text-center max-w-2xl mx-auto">
              <span className="material-symbols-outlined text-error text-5xl mb-4">error</span>
              <p className="text-error font-bold text-xl">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-6 bg-error text-white px-8 py-3 rounded-full font-bold hover:opacity-90 transition-opacity"
              >
                Thử lại
              </button>
            </div>
          ) : moviesWithShowtimes.length > 0 ? (
            <div className="space-y-12">
              {moviesWithShowtimes.map((m) => (
                <div key={m.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-surface-container-high/50 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row">
                  <Link to={`/phim/${m.id}`} className="w-full md:w-64 shrink-0 aspect-[2/3] relative group">
                    <img 
                      alt={m.title} 
                      src={m.poster} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      onError={(e) => (e.currentTarget.src = POSTER_FALLBACK)}
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold text-sm">Chi tiết</span>
                    </div>
                  </Link>
                  <div className="flex-grow p-8 md:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-black rounded uppercase tracking-wider">
                          Phim đang chiếu
                        </span>
                      </div>
                      <Link to={`/phim/${m.id}`} className="text-3xl font-black font-headline tracking-tight text-on-surface hover:text-primary transition-colors">
                        {m.title}
                      </Link>
                      
                      {/* Slots grouping by cinema */}
                      <div className="mt-8 space-y-8">
                        {Array.from(new Set(m.slots.map(s => s.cinemaName))).map(cinema => (
                          <div key={cinema} className="space-y-4">
                            <h4 className="flex items-center gap-2 text-primary font-bold text-lg">
                              <span className="material-symbols-outlined text-xl">theaters</span>
                              {cinema}
                            </h4>
                            <div className="flex flex-wrap gap-3">
                              {m.slots
                                .filter(s => s.cinemaName === cinema)
                                .sort((a,b) => a.startTime.localeCompare(b.startTime))
                                .map(st => (
                                  <Link 
                                    key={st.id} 
                                    to={`/dat-ve/${st.id}`}
                                    className="px-6 py-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col items-center min-w-[100px] hover:bg-primary hover:text-white hover:border-primary transition-all group/slot active:scale-95 shadow-sm"
                                  >
                                    <span className="text-lg font-black">{st.startTime}</span>
                                    <span className="text-[10px] font-bold opacity-70 group-hover/slot:opacity-90">{st.formatLabel}</span>
                                  </Link>
                                ))
                              }
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-32 bg-slate-50 rounded-[3rem] border border-dashed border-slate-300">
              <span className="material-symbols-outlined text-6xl text-slate-200 mb-6 font-thin">calendar_today</span>
              <h3 className="text-2xl font-bold text-slate-400">Không có suất chiếu cho ngày này</h3>
              <p className="text-slate-400 mt-2">Vui lòng chọn ngày khác hoặc quay lại sau.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="bg-slate-50 py-12 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div>
            <Link className="text-2xl font-black text-blue-600 tracking-tighter" to="/">Trạm Phim</Link>
            <p className="text-slate-500 text-sm mt-2">© 2026 Trạm Phim. Mọi quyền được bảo lưu.</p>
          </div>
          <div className="flex gap-8 text-sm font-bold text-slate-400">
            <Link to="/phim" className="hover:text-primary transition-colors">Danh sách phim</Link>
            <Link to="/" className="hover:text-primary transition-colors">Về chúng tôi</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
