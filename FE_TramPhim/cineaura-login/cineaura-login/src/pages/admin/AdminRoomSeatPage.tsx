import { useEffect, useMemo, useState } from 'react';
import { AdminHeader } from './AdminHeader';
import { getStoredToken } from '../../auth/session';

// ==========================================
// KIỂU DỮ LIỆU
// ==========================================
interface Room {
  room_id: number;
  room_name: string;
  capacity: number;
}

interface Seat {
  seat_id: number;
  seat_number: string;
  room: Room;
  isActive?: boolean;
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'https://be-tram-phim.onrender.com').replace(/\/+$/, '');
const authHeaders = (): Record<string, string> => {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ==========================================
// PARSE SEAT NUMBER (A1 -> row=A, col=1)
// ==========================================
function parseSeat(seatNumber: string): { row: string; col: number } {
  const match = seatNumber.match(/^([A-Za-z]+)(\d+)$/);
  if (!match) return { row: '?', col: 0 };
  return { row: match[1].toUpperCase(), col: parseInt(match[2]) };
}

// ==========================================
// COMPONENT
// ==========================================
export function AdminRoomSeatPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [isLoadingSeats, setIsLoadingSeats] = useState(false);
  const [selectedSeatId, setSelectedSeatId] = useState<number | null>(null);

  // ==========================================
  // GỌI API
  // ==========================================
  const fetchRooms = async () => {
    try {
      setIsLoadingRooms(true);
      const res = await fetch(`${baseUrl}/api/rooms`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        const list: Room[] = Array.isArray(data) ? data : [];
        setRooms(list);
        if (list.length > 0 && !selectedRoomId) {
          setSelectedRoomId(list[0].room_id);
        }
      }
    } catch { /* ignore */ }
    finally { setIsLoadingRooms(false); }
  };

  const fetchSeats = async (roomId: number) => {
    try {
      setIsLoadingSeats(true);
      const res = await fetch(`${baseUrl}/api/seats/room/${roomId}`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSeats(Array.isArray(data) ? data : []);
      } else {
        setSeats([]);
      }
    } catch {
      setSeats([]);
    } finally {
      setIsLoadingSeats(false);
    }
  };

  const toggleSeatStatus = async (seatId: number) => {
    try {
      const res = await fetch(`${baseUrl}/api/seats/${seatId}/status`, {
        method: 'PUT',
        headers: authHeaders()
      });
      if (res.ok) {
        // Cập nhật local state
        setSeats(prev => prev.map(s => 
          s.seat_id === seatId ? { ...s, isActive: !s.isActive } : s
        ));
      }
    } catch (err) {
      console.error("Lỗi cập nhật trạng thái ghế:", err);
    }
  };

  useEffect(() => { fetchRooms(); }, []);
  useEffect(() => {
    if (selectedRoomId != null) {
      fetchSeats(selectedRoomId);
      setSelectedSeatId(null);
    }
  }, [selectedRoomId]);

  // ==========================================
  // XỬ LÝ DỮ LIỆU GHẾ THÀNH SƠ ĐỒ
  // ==========================================
  const seatGrid = useMemo(() => {
    const rowMap = new Map<string, { col: number; seat: Seat }[]>();
    seats.forEach(s => {
      const { row, col } = parseSeat(s.seat_number);
      if (!rowMap.has(row)) rowMap.set(row, []);
      rowMap.get(row)!.push({ col, seat: s });
    });
    // Sort rows alphabetically, cols numerically
    const sortedRows = Array.from(rowMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([row, cols]) => ({
        row,
        seats: cols.sort((a, b) => a.col - b.col)
      }));
    return sortedRows;
  }, [seats]);

  const maxCol = useMemo(() => {
    let max = 0;
    seatGrid.forEach(r => r.seats.forEach(s => { if (s.col > max) max = s.col; }));
    return max;
  }, [seatGrid]);

  const selectedRoom = rooms.find(r => r.room_id === selectedRoomId);
  const selectedSeat = seats.find(s => s.seat_id === selectedSeatId);

  // ==========================================
  // RENDER
  // ==========================================
  return (
    <div className="bg-background font-body text-on-background min-h-screen selection:bg-primary-container selection:text-on-primary-container antialiased">
      <AdminHeader activeNav="cinemas" />

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-12">
          <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
            <span>Admin</span>
            <span className="material-symbols-outlined text-xs">chevron_right</span>
            <span className="text-primary font-medium">Phòng & Ghế</span>
          </nav>
          <h1 className="text-4xl font-headline font-extrabold tracking-tight text-on-background mb-2">
            Quản lý Phòng &amp; Sơ đồ Ghế
          </h1>
          <p className="text-on-surface-variant max-w-2xl">
            Xem cấu trúc phòng chiếu và sơ đồ ghế ngồi. Dữ liệu được lấy trực tiếp từ cơ sở dữ liệu.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Room List */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-headline font-bold">Danh sách Phòng</h2>
              <div className="flex items-center gap-1.5 text-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-base">meeting_room</span>
                <span className="font-semibold">{rooms.length} phòng</span>
              </div>
            </div>

            {isLoadingRooms ? (
              <div className="text-center py-12 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl animate-spin block mb-2">progress_activity</span>
                Đang tải danh sách phòng...
              </div>
            ) : rooms.length === 0 ? (
              <div className="text-center py-12 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl block mb-2">meeting_room</span>
                Chưa có phòng nào trong hệ thống.
              </div>
            ) : (
              <div className="space-y-4">
                {rooms.map(room => {
                  const active = room.room_id === selectedRoomId;
                  return (
                    <button
                      key={room.room_id}
                      type="button"
                      onClick={() => setSelectedRoomId(room.room_id)}
                      className={`w-full text-left p-6 rounded-xl transition-all ${
                        active
                          ? 'bg-surface-container-lowest border-l-4 border-primary shadow-sm'
                          : 'bg-surface-container-low hover:bg-surface-container-high cursor-pointer'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className={`font-bold text-lg ${active ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                            {room.room_name}
                          </h3>
                          <p className="text-[10px] font-mono text-on-surface-variant/50 uppercase mt-1">
                            ID: RM-{String(room.room_id).padStart(3, '0')}
                          </p>
                        </div>
                        {active && (
                          <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shrink-0">
                            Đang xem
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-1.5 text-sm text-on-surface-variant">
                          <span className="material-symbols-outlined text-base">event_seat</span>
                          <span className="font-semibold">{room.capacity} ghế</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Seat Map */}
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/10">
            {selectedRoom ? (
              <>
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pb-6 border-b border-surface-container">
                  <div>
                    <h2 className="text-2xl font-headline font-bold flex items-center gap-2">
                      Sơ đồ: {selectedRoom.room_name}
                      <span className="material-symbols-outlined text-primary">grid_view</span>
                    </h2>
                    <p className="text-on-surface-variant text-sm mt-1">
                      Sức chứa: <span className="font-bold text-on-surface">{selectedRoom.capacity}</span> ghế
                      {seats.length > 0 && <> • Đang hiển thị: <span className="font-bold text-primary">{seats.length}</span> ghế</>}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-surface-container-high border border-outline-variant/20" />
                      <span className="font-medium text-on-surface-variant">Ghế trống</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded bg-primary" />
                      <span className="font-medium text-on-surface-variant">Đang chọn</span>
                    </div>
                  </div>
                </div>

                {isLoadingSeats ? (
                  <div className="text-center py-20 text-on-surface-variant">
                    <span className="material-symbols-outlined text-4xl animate-spin block mb-2">progress_activity</span>
                    Đang tải sơ đồ ghế...
                  </div>
                ) : seats.length === 0 ? (
                  <div className="text-center py-20 text-on-surface-variant">
                    <span className="material-symbols-outlined text-5xl block mb-3">event_seat</span>
                    <p className="font-bold text-lg mb-1">Chưa có ghế nào</p>
                    <p className="text-sm">Phòng này chưa được thiết lập sơ đồ ghế trong Database.</p>
                  </div>
                ) : (
                  <>
                    {/* Screen */}
                    <div className="relative w-full h-12 mb-12 flex justify-center">
                      <div className="w-4/5 h-2 bg-surface-container-high rounded-full absolute bottom-0 shadow-[0_-8px_20px_rgba(121,157,255,0.3)]" />
                      <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-on-surface-variant opacity-50 absolute bottom-6">
                        Màn hình / Screen
                      </span>
                    </div>

                    {/* Seat Grid */}
                    <div className="flex flex-col items-center gap-2 overflow-x-auto pb-8" style={{ scrollbarWidth: 'none' }}>
                      {seatGrid.map(rowData => (
                        <div key={rowData.row} className="flex items-center gap-1.5">
                          {/* Row label left */}
                          <div className="w-8 text-center font-bold text-on-surface-variant/50 text-sm shrink-0">
                            {rowData.row}
                          </div>
                          {/* Seats */}
                          {Array.from({ length: maxCol }, (_, i) => {
                            const colNum = i + 1;
                            const seatData = rowData.seats.find(s => s.col === colNum);
                            if (!seatData) {
                              return <div key={colNum} className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />;
                            }
                            const isSelected = seatData.seat.seat_id === selectedSeatId;
                            const isLocked = seatData.seat.isActive === false;

                            return (
                              <button
                                key={seatData.seat.seat_id}
                                type="button"
                                onClick={() => setSelectedSeatId(isSelected ? null : seatData.seat.seat_id)}
                                title={`${seatData.seat.seat_number}${isLocked ? ' (Đang bảo trì)' : ''}`}
                                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-md cursor-pointer transition-all shrink-0 flex items-center justify-center text-[9px] font-bold relative ${
                                  isSelected
                                    ? 'bg-primary text-white ring-2 ring-primary ring-offset-1 scale-110'
                                    : isLocked
                                      ? 'bg-surface-container-highest text-on-surface/20 grayscale'
                                      : 'bg-surface-container-high hover:ring-2 hover:ring-primary/40 text-on-surface-variant/60 hover:text-on-surface'
                                }`}
                              >
                                {isLocked ? (
                                  <span className="material-symbols-outlined text-[14px]">build</span>
                                ) : (
                                  colNum
                                )}
                                {isLocked && !isSelected && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-full h-[1px] bg-on-surface/20 rotate-45" />
                                  </div>
                                )}
                              </button>
                            );
                          })}
                          {/* Row label right */}
                          <div className="w-8 text-center font-bold text-on-surface-variant/50 text-sm shrink-0">
                            {rowData.row}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Selected seat info */}
                    {selectedSeat && (
                      <div className="mt-6 p-6 bg-surface-container-low rounded-xl flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-lg bg-primary flex items-center justify-center text-white font-black text-lg shrink-0">
                            {selectedSeat.seat_number}
                          </div>
                          <div>
                            <p className="font-bold text-on-surface text-lg">
                              Ghế {selectedSeat.seat_number}
                            </p>
                            <p className="text-sm text-on-surface-variant">
                              Mã ghế: <span className="font-mono">#{selectedSeat.seat_id}</span> • 
                              Phòng: {selectedRoom.room_name}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button
                            onClick={() => toggleSeatStatus(selectedSeat.seat_id)}
                            className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-all shadow-sm ${
                              selectedSeat.isActive === false
                                ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                                : 'bg-surface-container-highest text-error hover:bg-error/10 border border-error/20'
                            }`}
                          >
                            <span className="material-symbols-outlined text-base">
                              {selectedSeat.isActive === false ? 'check_circle' : 'block'}
                            </span>
                            {selectedSeat.isActive === false ? 'Mở khóa ghế' : 'Khóa ghế (Bảo trì)'}
                          </button>
                          <div className="flex items-center gap-2 px-4 py-2 bg-surface-container-lowest rounded-lg border border-outline-variant/20">
                            <span className="material-symbols-outlined text-base text-primary">event_seat</span>
                            <span className="text-sm font-medium text-on-surface-variant">Hàng {parseSeat(selectedSeat.seat_number).row}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-surface-container-low rounded-xl p-4 text-center">
                        <span className="text-2xl font-black text-on-surface">{seats.length}</span>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 mt-1">Tổng ghế</p>
                      </div>
                      <div className="bg-surface-container-low rounded-xl p-4 text-center">
                        <span className="text-2xl font-black text-primary">{seatGrid.length}</span>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 mt-1">Số hàng</p>
                      </div>
                      <div className="bg-surface-container-low rounded-xl p-4 text-center">
                        <span className="text-2xl font-black text-tertiary">{maxCol}</span>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 mt-1">Số cột</p>
                      </div>
                      <div className="bg-surface-container-low rounded-xl p-4 text-center">
                        <span className="text-2xl font-black text-on-surface">{selectedRoom.capacity}</span>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/50 mt-1">Sức chứa</p>
                      </div>
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="text-center py-20 text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl block mb-3">select_all</span>
                <p className="font-bold text-lg">Chọn một phòng bên trái</p>
                <p className="text-sm mt-1">Sơ đồ ghế sẽ hiển thị tại đây.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 border-t border-surface-container-low bg-surface-container-lowest mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <div className="text-lg font-bold text-on-surface font-headline">CineAura Bright</div>
            <p className="text-sm text-on-surface-variant leading-relaxed">Hệ thống quản lý rạp chiếu phim hàng đầu.</p>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-on-surface mb-2">Hỗ trợ</span>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Chăm sóc khách hàng</a>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Điều khoản sử dụng</a>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <span className="font-bold text-on-surface mb-2">Phát triển</span>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Hợp tác</a>
            <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Chính sách bảo mật</a>
          </div>
          <div className="space-y-4">
            <span className="font-bold text-on-surface font-headline">Liên hệ</span>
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
