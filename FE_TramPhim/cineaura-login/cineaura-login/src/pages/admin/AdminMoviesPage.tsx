import React, { useState, useEffect, useMemo } from 'react';
import { AdminHeader } from './AdminHeader';
import { getStoredToken } from '../../auth/session';

// ==========================================
// 1. ĐỊNH NGHĨA KIỂU DỮ LIỆU
// ==========================================
interface Genre {
  genre_id: number;
  genre_name: string;
}

interface Movie {
  movie_id?: number;
  title: string;
  description?: string;
  genres: Genre[];
  duration: number | string;
  release_date?: string;
  poster_url?: string;
  status?: string;
  hasActiveShowtimes?: boolean;
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://be-tram-phim.onrender.com').replace(/\/+$/, '');
const API_URL = `${baseUrl}/api/movies`;

const authHeaders = () => {
  const token = getStoredToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export function AdminMoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [movieToDelete, setMovieToDelete] = useState<number | null>(null);

  // STATE TÌM KIẾM & LỌC
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Thể loại: Tất cả');
  const [selectedOrder, setSelectedOrder] = useState('Sắp xếp: Mới nhất');

  // STATE DANH SÁCH THỂ LOẠI TỪ API
  const [allGenresList, setAllGenresList] = useState<any[]>([]);
  const [isGenreDropdownOpen, setIsGenreDropdownOpen] = useState(false);

  // STATE PHÂN TRANG (PAGINATION)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; 

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [formData, setFormData] = useState({
    title: '', description: '', genreIds: '', duration: '', releaseDate: '', posterUrl: '', status: 'Đã phát hành'
  });

  const fetchMovies = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(API_URL, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to load');
      const data = await res.json();
      setMovies(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast("Lỗi khi tải danh sách phim từ máy chủ!", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchGenres = async () => {
    try {
      const res = await fetch(`${baseUrl}/api/genres`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAllGenresList(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { 
    fetchMovies(); 
    fetchGenres();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedGenre, selectedOrder]);

  const executeDelete = async () => {
    if (!movieToDelete) return;
    try {
      const res = await fetch(`${API_URL}/${movieToDelete}`, { 
        method: 'DELETE',
        headers: authHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        showToast(data.message || "Đã lưu trữ phim thành công!", "success");
        setMovies(movies.filter(movie => movie.movie_id !== movieToDelete));
      } else {
        const errorData = await res.json();
        showToast(errorData.error || "Xóa thất bại!", "error");
      }
    } catch (error) { 
      showToast("Lỗi kết nối máy chủ!", "error");
    } finally {
      setMovieToDelete(null); 
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: formData.title, description: formData.description, duration: parseInt(formData.duration as string) || 0,
      release_date: formData.releaseDate, poster_url: formData.posterUrl, status: formData.status, 
      genre_ids: formData.genreIds.split(',').map(id => parseInt(id.trim())).filter(n => !isNaN(n))
    };

    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `${API_URL}/${editingId}` : API_URL;

    try {
      const res = await fetch(url, { 
        method, 
        headers: { 
          'Content-Type': 'application/json',
          ...authHeaders()
        }, 
        body: JSON.stringify(payload) 
      });
      if (res.ok) {
        setIsModalOpen(false); fetchMovies();
        showToast(editingId ? "Cập nhật thành công!" : "Thêm mới thành công!", "success");
      } else showToast("Lưu thất bại! Kiểm tra lại.", "error");
    } catch (error) { showToast("Mất kết nối máy chủ!", "error"); }
  };

  const handleOpenModal = (movie: Movie | null = null) => {
    if (movie) {
      setFormData({
        title: movie.title, description: movie.description || '', genreIds: movie.genres?.map(g => g.genre_id).join(', ') || '',
        duration: String(movie.duration), releaseDate: movie.release_date || '', posterUrl: movie.poster_url || '', status: movie.status || 'Đã phát hành'
      });
      setEditingId(movie.movie_id || null);
    } else {
      setFormData({ title: '', description: '', genreIds: '', duration: '', releaseDate: '', posterUrl: '', status: 'Đã phát hành' });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const allGenres = useMemo(() => {
    const genresSet = new Set<string>();
    movies.forEach(m => m.genres?.forEach(g => genresSet.add(g.genre_name)));
    return Array.from(genresSet);
  }, [movies]);

  const filteredMovies = useMemo(() => {
    const list = movies.filter(movie => {
      const matchSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) || String(movie.movie_id).includes(searchTerm);
      const matchGenre = selectedGenre !== 'Thể loại: Tất cả' ? movie.genres?.some(g => g.genre_name === selectedGenre) : true;
      return matchSearch && matchGenre;
    });

    // SẮP XẾP ƯU TIÊN: Đưa phim có suất chiếu lên đầu
    return [...list].sort((a, b) => {
      if (a.hasActiveShowtimes && !b.hasActiveShowtimes) return -1;
      if (!a.hasActiveShowtimes && b.hasActiveShowtimes) return 1;
      return 0; // Giữ nguyên thứ tự nếu cùng trạng thái
    });
  }, [movies, searchTerm, selectedGenre]);

  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentMovies = filteredMovies.slice(startIndex, startIndex + itemsPerPage);
  const activeMoviesCount = movies.filter(m => !!m.hasActiveShowtimes).length;

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Đang cập nhật';
    const parts = dateString.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateString;
  };

  const getMovieStatus = (movie: Movie) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // 1. Ưu tiên cao nhất: Có suất chiếu hoạt động -> Đang chiếu
    if (movie.hasActiveShowtimes) {
      return { label: 'Đang chiếu', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' };
    }

    // 2. Nếu ngày khởi chiếu ở tương lai -> Luôn là Sắp chiếu
    if (movie.release_date && movie.release_date > todayStr) {
      return { label: 'Sắp chiếu', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' };
    }

    // 3. Nếu đã đến ngày khởi chiếu (hoặc qua rồi) mà vẫn không có suất -> Chờ suất chiếu
    if (movie.status === 'Đã phát hành' || (movie.release_date && movie.release_date <= todayStr)) {
      return { label: 'Chờ suất chiếu', color: 'bg-amber-500/10 text-amber-600 border-amber-500/20' };
    }

    // 4. Mặc định
    return { label: 'Sắp chiếu', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20' };
  };

  return (
    <div className="bg-background text-on-surface min-h-screen font-body antialiased relative">
      {/* Top Navigation from AdminHeader */}
      <AdminHeader activeNav="movies" />

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[9999] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 font-bold text-white transition-all transform animate-bounce-short ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
          <span className="material-symbols-outlined text-2xl">{toast.type === 'success' ? 'check_circle' : 'error'}</span>
          <span className="tracking-wide">{toast.message}</span>
        </div>
      )}

      {/* DELETE MODAL */}
      {movieToDelete !== null && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setMovieToDelete(null)}></div>
          <div className="relative bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl transform transition-all text-center animate-slide-up">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-inner">
               <span className="material-symbols-outlined text-4xl">warning</span>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Xóa phim này?</h3>
            <p className="text-slate-500 text-sm mb-8">Dữ liệu bị xóa sẽ <span className="font-bold text-slate-700">không thể khôi phục</span>.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setMovieToDelete(null)} className="flex-1 px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors">Hủy bỏ</button>
              <button onClick={executeDelete} className="flex-1 px-5 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl shadow-lg shadow-red-500/30 transition-all active:scale-95">Xóa ngay</button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto z-10">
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
            <button onClick={() => handleOpenModal()} className="bg-primary hover:bg-primary-dim text-on-primary px-6 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">add_circle</span>
              Thêm Phim Mới
            </button>
          </div>

          {/* Filters & Search Bento Area */}
          <div className="bg-surface-container-lowest rounded-3xl p-6 flex flex-wrap items-center gap-4 shadow-[0_10px_40px_-10px_rgba(0,82,208,0.08)]">
            <div className="flex-1 min-w-[300px] relative">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">search</span>
              <input 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-surface-container-low rounded-2xl border-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all text-sm outline-none" 
                placeholder="Tìm tên phim hoặc mã phim..." 
                type="text"
              />
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <select value={selectedGenre} onChange={e => setSelectedGenre(e.target.value)} className="appearance-none pl-5 pr-12 py-4 bg-surface-container-low rounded-2xl border-none text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none cursor-pointer">
                  <option value="Thể loại: Tất cả">Thể loại: Tất cả</option>
                  {allGenres.map(genre => <option key={genre} value={genre}>{genre}</option>)}
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">expand_more</span>
              </div>
              <div className="relative">
                <select value={selectedOrder} onChange={e => setSelectedOrder(e.target.value)} className="appearance-none pl-5 pr-12 py-4 bg-surface-container-low rounded-2xl border-none text-sm font-medium focus:ring-2 focus:ring-primary/20 focus:bg-white transition-all outline-none cursor-pointer">
                  <option value="Sắp xếp: Mới nhất">Sắp xếp: Mới nhất</option>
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
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Trạng Thái</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Thể Loại</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant">Ngày Khởi Chiếu</th>
                  <th className="px-6 py-5 text-xs font-bold uppercase tracking-wider text-on-surface-variant text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {isLoading ? (
                  <tr><td colSpan={5} className="text-center py-12 text-on-surface-variant font-medium">Đang tải dữ liệu phim...</td></tr>
                ) : currentMovies.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-12 text-on-surface-variant font-medium">Không tìm thấy kết quả nào phù hợp.</td></tr>
                ) : (
                  currentMovies.map((movie) => (
                    <tr key={movie.movie_id} className="hover:bg-surface-container-low/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-24 rounded-xl overflow-hidden bg-slate-200 flex-shrink-0 relative">
                            {getMovieStatus(movie).label === 'Sắp chiếu' && (
                              <div className="absolute top-0 left-0 right-0 bg-yellow-400 text-yellow-900 text-[8px] font-black uppercase text-center py-0.5">Sắp chiếu</div>
                            )}
                            <img alt={`Poster ${movie.title}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" src={movie.poster_url || "https://via.placeholder.com/64x96"} />
                          </div>
                          <div>
                            <div className="font-bold text-on-surface text-lg">{movie.title}</div>
                            <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant/70 mt-1">
                              <span className="material-symbols-outlined text-sm text-primary">schedule</span>
                              {movie.duration} phút
                            </div>
                            <div className="text-[10px] font-mono text-on-surface-variant/50 mt-1 uppercase">ID: MV-{String(movie.movie_id).padStart(4, '0')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-3 py-1 text-[10px] font-black rounded-full border uppercase tracking-widest ${getMovieStatus(movie).color}`}>
                          {getMovieStatus(movie).label}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-wrap gap-2">
                          {movie.genres && movie.genres.length > 0 ? movie.genres.map((tag, idx) => (
                            <span key={idx} className="px-3 py-1 text-[10px] font-bold rounded-full border border-primary/10 bg-primary/5 text-primary uppercase tracking-tighter">
                              {tag.genre_name}
                            </span>
                          )) : <span className="text-xs text-on-surface-variant/50 italic">Đang cập nhật</span>}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-sm font-medium text-on-surface-variant">
                        {formatDate(movie.release_date)}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleOpenModal(movie)} className="p-2 hover:bg-primary/10 text-primary rounded-lg transition-colors" title="Chỉnh sửa">
                            <span className="material-symbols-outlined">edit_note</span>
                          </button>
                          <button onClick={() => setMovieToDelete(movie.movie_id!)} className="p-2 hover:bg-error/10 text-error rounded-lg transition-colors" title="Xóa phim">
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Stats & Pagination */}
          {!isLoading && (
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-4">
              <div className="flex gap-8">
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">Tổng số phim</span>
                  <span className="text-2xl font-black text-on-surface">{movies.length}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50">Đang chiếu</span>
                  <span className="text-2xl font-black text-primary">{activeMoviesCount}</span>
                </div>
              </div>
              
              {totalPages > 0 && (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">chevron_left</span>
                  </button>
                  
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button 
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-colors font-semibold shadow-sm ${
                          currentPage === pageNum 
                            ? 'bg-primary text-white font-bold' 
                            : 'bg-surface-container-lowest hover:bg-surface-container-low text-on-surface-variant'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}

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

      {/* ADD/EDIT MODAL OVERLAY */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-surface-container-lowest w-full max-w-2xl rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] animate-slide-up overflow-hidden">
            <div className="px-8 py-6 border-b border-surface-container-low flex justify-between items-center">
              <h3 className="text-2xl font-black text-on-surface font-headline">{editingId ? "Cập nhật phim" : "Thêm phim mới"}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form id="movieForm" onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Tên phim</label>
                <input required className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} type="text" placeholder="Nhập tên phim..." />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Mô tả tóm tắt</label>
                <textarea className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Nội dung chính của phim..." />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2 relative">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Thể loại</label>
                  <div 
                    onClick={() => setIsGenreDropdownOpen(!isGenreDropdownOpen)}
                    className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl cursor-pointer flex justify-between items-center transition-all font-medium text-on-surface text-sm"
                  >
                    <span className="truncate">
                      {formData.genreIds 
                        ? formData.genreIds.split(',').map(id => {
                            const gid = parseInt(id.trim());
                            const g = allGenresList.find(x => x.genre_id === gid || x.id === gid);
                            return g ? (g.genre_name || g.name) : id;
                          }).join(', ')
                        : 'Chọn thể loại...'
                      }
                    </span>
                    <span className="material-symbols-outlined text-on-surface-variant">expand_more</span>
                  </div>
                  
                  {isGenreDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] border border-surface-container-low z-50 p-2 max-h-60 overflow-y-auto custom-scrollbar">
                      {allGenresList.length > 0 ? allGenresList.map(g => {
                        const gid = g.genre_id || g.id!;
                        const gname = g.genre_name || g.name;
                        const isSelected = formData.genreIds.split(',').map(s => parseInt(s.trim())).includes(gid);
                        
                        return (
                          <div 
                            key={gid} 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              const currentIds = formData.genreIds ? formData.genreIds.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n)) : [];
                              if (currentIds.includes(gid)) {
                                setFormData({...formData, genreIds: currentIds.filter(id => id !== gid).join(', ')});
                              } else {
                                setFormData({...formData, genreIds: [...currentIds, gid].join(', ')});
                              }
                            }}
                            className="flex items-center gap-3 px-3 py-2.5 hover:bg-surface-container-lowest cursor-pointer rounded-xl transition-colors"
                          >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary' : 'border-outline/30'}`}>
                              {isSelected && <span className="material-symbols-outlined text-white text-[14px] font-bold">check</span>}
                            </div>
                            <span className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-on-surface'}`}>{gname}</span>
                          </div>
                        )
                      }) : (
                        <div className="px-3 py-4 text-sm text-on-surface-variant text-center italic">Đang tải danh sách...</div>
                      )}
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Thời lượng (phút)</label>
                  <input required className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} type="number" placeholder="VD: 120" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Ngày phát hành</label>
                  <input className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm" value={formData.releaseDate} onChange={e => setFormData({...formData, releaseDate: e.target.value})} type="date" />
                </div>
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">Trạng thái</label>
                  <select className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                     <option value="Đã phát hành">Đã phát hành</option>
                     <option value="Sắp ra mắt">Sắp ra mắt</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold text-on-surface-variant uppercase tracking-widest">URL Poster</label>
                <input className="w-full px-5 py-4 bg-surface-container-low border-none rounded-2xl focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none transition-all font-medium text-on-surface text-sm" value={formData.posterUrl} onChange={e => setFormData({...formData, posterUrl: e.target.value})} type="url" placeholder="https://..." />
              </div>
            </form>
            <div className="px-8 py-6 border-t border-surface-container-low flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-8 py-3 text-on-surface-variant font-bold hover:bg-surface-container-high rounded-xl transition-colors">Hủy bỏ</button>
              <button type="submit" form="movieForm" className="px-8 py-3 bg-primary hover:bg-primary-dim text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-95">Lưu dữ liệu</button>
            </div>
          </div>
        </div>
      )}

      {/* Site Footer */}
      <footer className="w-full py-12 border-t border-surface-container-low bg-surface-container-lowest mt-12 relative z-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <div className="text-lg font-bold text-on-surface font-headline">CineAura Bright</div>
            <p className="text-sm text-on-surface-variant leading-relaxed">Hệ thống quản lý rạp chiếu phim hàng đầu, mang lại ánh hào quang của sự thuần khiết cho mọi trải nghiệm điện ảnh.</p>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-on-surface mb-2">Hệ thống</span>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Báo cáo doanh thu</a>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Thiết lập hệ thống</a>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-on-surface mb-2">Phát triển</span>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Chăm sóc khách hàng</a>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Chính sách bảo mật</a>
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
