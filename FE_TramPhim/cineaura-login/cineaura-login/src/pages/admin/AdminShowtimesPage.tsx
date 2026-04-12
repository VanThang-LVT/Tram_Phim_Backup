import { useState, useEffect, useMemo } from 'react';
import { AdminHeader } from './AdminHeader';
import { getStoredToken } from '../../auth/session';

// ==========================================
// KIỂU DỮ LIỆU
// ==========================================
interface Movie { movie_id: number; title: string; }
interface Room  { room_id: number; room_name: string; capacity: number; }
interface ShowtimeItem {
  showtime_id: number;
  movie: Movie;
  room: Room;
  show_date: string;
  start_time: string;
  end_time: string;
  price: number;
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://be-tram-phim.onrender.com').replace(/\/+$/, '');

const authHeaders = (): Record<string, string> => {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ==========================================
// COMPONENT CHÍNH
// ==========================================
export function AdminShowtimesPage() {
  const [showtimes, setShowtimes] = useState<ShowtimeItem[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Bộ lọc
  const [filterDate, setFilterDate] = useState('');
  const [filterRoom, setFilterRoom] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [hideFinished, setHideFinished] = useState(false);

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Form thêm/sửa
  const [form, setForm] = useState({
    movie_id: '', room_id: '', show_date: '', start_time: '', end_time: '', price: ''
  });

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ==========================================
  // GỌI API
  // ==========================================
  const fetchShowtimes = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${baseUrl}/api/showtimes/admin-list`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Lỗi tải');
      const data = await res.json();
      setShowtimes(Array.isArray(data) ? data : []);
    } catch {
      showToast('Không tải được danh sách suất chiếu!', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMovies = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/movies`, { headers: authHeaders() });
      if (res.ok) { const d = await res.json(); setMovies(Array.isArray(d) ? d : []); }
    } catch { /* ignore */ }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/rooms`, { headers: authHeaders() });
      if (res.ok) { const d = await res.json(); setRooms(Array.isArray(d) ? d : []); }
    } catch { /* ignore */ }
  };

  useEffect(() => { fetchShowtimes(); fetchMovies(); fetchRooms(); }, []);
  useEffect(() => { setCurrentPage(1); }, [filterDate, filterRoom, searchTerm, hideFinished]);

  // ==========================================
  // LỌC & PHÂN TRANG
  // ==========================================
  const filtered = useMemo(() => {
    return showtimes.filter(st => {
      const matchDate = !filterDate || st.show_date === filterDate;
      const matchRoom = filterRoom === 'all' || String(st.room?.room_id) === filterRoom;
      const matchSearch = !searchTerm || st.movie?.title?.toLowerCase().includes(searchTerm.toLowerCase());
      
      let matchFinished = true;
      if (hideFinished) {
        const now = new Date();
        const endStr = `${st.show_date}T${st.end_time}`;
        matchFinished = new Date(endStr) > now;
      }

      return matchDate && matchRoom && matchSearch && matchFinished;
    });
  }, [showtimes, filterDate, filterRoom, searchTerm, hideFinished]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // ==========================================
  // THÊM / SỬA / XÓA
  // ==========================================
  const openAddModal = () => {
    setEditingId(null);
    setForm({ movie_id: '', room_id: '', show_date: '', start_time: '', end_time: '', price: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (st: ShowtimeItem) => {
    setEditingId(st.showtime_id);
    setForm({
      movie_id: String(st.movie?.movie_id ?? ''),
      room_id: String(st.room?.room_id ?? ''),
      show_date: st.show_date ?? '',
      start_time: st.start_time?.slice(0, 5) ?? '',
      end_time: st.end_time?.slice(0, 5) ?? '',
      price: String(st.price ?? '')
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      movie_id: parseInt(form.movie_id),
      room_id: parseInt(form.room_id),
      show_date: form.show_date,
      start_time: form.start_time,
      end_time: form.end_time,
      price: parseFloat(form.price)
    };

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${baseUrl}/api/showtimes/${editingId}` : `${baseUrl}/api/showtimes`;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast(editingId ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
        setIsModalOpen(false);
        fetchShowtimes();
      } else {
        const text = await res.text();
        showToast(text || 'Lỗi khi lưu!', 'error');
      }
    } catch {
      showToast('Mất kết nối máy chủ!', 'error');
    }
  };

  const executeDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`${baseUrl}/api/showtimes/${deleteId}`, {
        method: 'DELETE', headers: authHeaders()
      });
      if (res.ok) {
        showToast('Đã xóa suất chiếu thành công!', 'success');
        setShowtimes(prev => prev.filter(s => s.showtime_id !== deleteId));
      } else {
        const errorText = await res.text();
        showToast(errorText || 'Xóa thất bại!', 'error');
      }
    } catch {
      showToast('Lỗi kết nối!', 'error');
    } finally {
      setDeleteId(null);
    }
  };

  // ==========================================
  // HELPERS
  // ==========================================
  const formatDate = (s: string) => {
    if (!s) return '—';
    const [y, m, d] = s.split('-');
    return `${d}/${m}/${y}`;
  };
  const formatTime = (s: string) => s ? s.slice(0, 5) : '—';
  const formatPrice = (p: number) => p != null ? Number(p).toLocaleString('vi-VN') + 'đ' : '—';

  const getShowtimeStatus = (st: ShowtimeItem) => {
    const now = new Date();
    const start = new Date(`${st.show_date}T${st.start_time}`);
    const end = new Date(`${st.show_date}T${st.end_time}`);

    if (now < start) return { label: 'Sắp chiếu', color: 'bg-blue-500/10 text-blue-600 border-blue-200' };
    if (now >= start && now <= end) return { label: 'Đang chiếu', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 animate-pulse' };
    return { label: 'Đã chiếu', color: 'bg-slate-500/10 text-slate-500 border-slate-200', isPast: true };
  };

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="bg-background text-on-surface min-h-screen font-body antialiased relative">
      <AdminHeader activeNav="showtimes" />

      {/* TOAST */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[9999] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 font-bold text-white transition-all ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
          <span className="material-symbols-outlined text-2xl">{toast.type === 'success' ? 'check_circle' : 'error'}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* DELETE CONFIRM */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
          <div className="relative bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
              <span className="material-symbols-outlined text-4xl">warning</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Xóa suất chiếu?</h3>
            <p className="text-slate-500 text-sm mb-8">Hành động này <span className="font-bold text-slate-700">không thể hoàn tác</span>.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setDeleteId(null)} className="flex-1 px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors">Hủy</button>
              <button onClick={executeDelete} className="flex-1 px-5 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all active:scale-95">Xóa ngay</button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        <div className="space-y-8">

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
                <span>Admin</span>
                <span className="material-symbols-outlined text-xs">chevron_right</span>
                <span className="text-primary font-medium">Suất chiếu</span>
              </nav>
              <h1 className="text-4xl font-extrabold text-on-surface tracking-tight leading-none font-headline">Quản lý Suất chiếu</h1>
              <p className="text-on-surface-variant mt-1">Điều phối và tối ưu hóa lịch chiếu tại các phòng.</p>
            </div>
            <button onClick={openAddModal} className="bg-primary hover:bg-primary-dim text-on-primary px-6 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">add_circle</span>
              Thêm Suất Chiếu
            </button>
          </div>

          {/* Filters */}
          <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">Ngày chiếu</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">calendar_today</span>
                  <input
                    type="date"
                    value={filterDate}
                    onChange={e => setFilterDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-3.5 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm outline-none font-medium"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">Phòng chiếu</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">meeting_room</span>
                  <select
                    value={filterRoom}
                    onChange={e => setFilterRoom(e.target.value)}
                    className="w-full pl-10 pr-4 py-3.5 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm outline-none font-medium appearance-none cursor-pointer"
                  >
                    <option value="all">Tất cả phòng</option>
                    {rooms.map(r => <option key={r.room_id} value={String(r.room_id)}>{r.room_name}</option>)}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">expand_more</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-on-surface-variant px-1">Tìm phim</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant pointer-events-none">search</span>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Nhập tên phim..."
                    className="w-full pl-10 pr-4 py-3.5 bg-surface-container-low border-none rounded-2xl focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm outline-none font-medium"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 self-end h-[58px] bg-surface-container-low px-4 rounded-2xl">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={hideFinished} onChange={e => setHideFinished(e.target.checked)} className="sr-only peer" />
                  <div className="w-11 h-6 bg-outline-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
                <span className="text-sm font-bold text-on-surface-variant">Ẩn suất chiếu đã xong</span>
              </div>
            </div>
            {filterDate && (
              <button onClick={() => setFilterDate('')} className="mt-3 text-xs font-bold text-primary hover:underline flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">close</span> Xóa bộ lọc ngày
              </button>
            )}
          </div>

          {/* TABLE */}
          <div className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-surface-container-low/50">
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">ID</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Phim</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Phòng</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Trạng thái</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Ngày chiếu</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Giờ</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={7} className="text-center py-16 text-on-surface-variant font-medium">
                    <span className="material-symbols-outlined text-4xl animate-spin block mb-2">progress_activity</span>
                    Đang tải dữ liệu...
                  </td></tr>
                ) : currentItems.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-16 text-on-surface-variant font-medium">
                    <span className="material-symbols-outlined text-4xl block mb-2">event_busy</span>
                    Không tìm thấy suất chiếu nào.
                  </td></tr>
                ) : currentItems.map(st => {
                  const status = getShowtimeStatus(st);
                  return (
                    <tr key={st.showtime_id} className={`hover:bg-surface-container-low/30 transition-colors group ${status.isPast ? 'opacity-50 grayscale-[0.5]' : ''}`}>
                      <td className="px-6 py-4">
                        <span className="text-[10px] font-mono font-bold text-on-surface-variant/50 uppercase">ST-{String(st.showtime_id).padStart(4, '0')}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-on-surface truncate max-w-[200px] block" title={st.movie?.title}>{st.movie?.title ?? '—'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 text-[10px] font-bold rounded-full border border-primary/10 bg-primary/5 text-primary uppercase tracking-tighter">
                          {st.room?.room_name ?? '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-[10px] font-black rounded-full border uppercase tracking-widest ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-on-surface-variant">{formatDate(st.show_date)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
                          <span className="material-symbols-outlined text-sm">schedule</span>
                          {formatTime(st.start_time)} — {formatTime(st.end_time)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          {!status.isPast && (
                            <button onClick={() => openEditModal(st)} className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors" title="Sửa">
                              <span className="material-symbols-outlined">edit_note</span>
                            </button>
                          )}
                          <button onClick={() => setDeleteId(st.showtime_id)} className="p-2 hover:bg-error/10 text-error rounded-lg transition-colors" title="Xóa">
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Stats & Pagination */}
          {!isLoading && (
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-4">
              <div className="flex gap-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">Tổng suất chiếu</span>
                  <span className="text-2xl font-black text-on-surface">{showtimes.length}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">Đang hiển thị</span>
                  <span className="text-2xl font-black text-primary">{filtered.length}</span>
                </div>
              </div>
              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors font-semibold shadow-sm ${currentPage === i + 1 ? 'bg-primary text-white font-bold' : 'bg-surface-container-lowest hover:bg-surface-container-low text-on-surface-variant'}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">chevron_right</span>
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* ADD/EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-surface-container-lowest w-full max-w-xl rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            <div className="px-8 py-6 border-b border-surface-container-low flex justify-between items-center">
              <h3 className="text-2xl font-black text-on-surface font-headline">{editingId ? 'Cập nhật suất chiếu' : 'Thêm suất chiếu mới'}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form id="stForm" onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto">
              {/* Chọn Phim */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Phim</label>
                <select required value={form.movie_id} onChange={e => setForm({ ...form, movie_id: e.target.value })}
                  className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm appearance-none cursor-pointer"
                >
                  <option value="">— Chọn phim —</option>
                  {movies.map(m => <option key={m.movie_id} value={String(m.movie_id)}>{m.title}</option>)}
                </select>
              </div>
              {/* Chọn Phòng */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Phòng chiếu</label>
                <select required value={form.room_id} onChange={e => setForm({ ...form, room_id: e.target.value })}
                  className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm appearance-none cursor-pointer"
                >
                  <option value="">— Chọn phòng —</option>
                  {rooms.map(r => <option key={r.room_id} value={String(r.room_id)}>{r.room_name} (Sức chứa: {r.capacity})</option>)}
                </select>
              </div>
              {/* Ngày + Giờ */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Ngày chiếu</label>
                  <input required type="date" value={form.show_date} onChange={e => setForm({ ...form, show_date: e.target.value })}
                    className="w-full px-4 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Giờ bắt đầu</label>
                  <input required type="time" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })}
                    className="w-full px-4 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Giờ kết thúc</label>
                  <input required type="time" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })}
                    className="w-full px-4 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm"
                  />
                </div>
              </div>
              {/* Giá vé */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Giá vé (VNĐ)</label>
                <input required type="number" min="0" step="1000" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="VD: 75000"
                  className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm"
                />
              </div>
            </form>
            <div className="px-8 py-6 border-t border-surface-container-low flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-3 text-on-surface-variant font-bold hover:bg-surface-container-high rounded-xl transition-colors">Hủy bỏ</button>
              <button type="submit" form="stForm" className="px-8 py-3 bg-primary hover:bg-primary-dim text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95">Lưu dữ liệu</button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full py-12 border-t border-surface-container-low bg-surface-container-lowest mt-12 relative z-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <div className="text-lg font-bold text-on-surface font-headline">CineAura Bright</div>
            <p className="text-sm text-on-surface-variant leading-relaxed">Hệ thống quản lý rạp chiếu phim hàng đầu.</p>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-on-surface mb-2">Hệ thống</span>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Báo cáo</a>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-on-surface mb-2">Phát triển</span>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Chính sách</a>
          </div>
          <div className="space-y-4">
            <span className="font-bold text-on-surface">Liên hệ</span>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors text-on-surface-variant">
                <span className="material-symbols-outlined text-base">share</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors text-on-surface-variant">
                <span className="material-symbols-outlined text-base">mail</span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12 text-center text-xs text-on-surface-variant/50 border-t border-surface-container-low pt-6">
          © 2024 CineAura Bright. Hào quang của sự thuần khiết.
        </div>
      </footer>
    </div>
  );
}
