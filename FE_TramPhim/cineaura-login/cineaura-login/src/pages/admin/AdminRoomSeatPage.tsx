import { useEffect, useMemo, useState } from 'react';
import { AdminHeader } from './AdminHeader';

type SeatKind = 'standard' | 'maintenance' | 'broken';

const ROOMS = [
  {
    id: 'p01',
    title: 'Phòng 01 - IMAX',
    subtitle: 'Hệ thống âm thanh Dolby Atmos',
    seats: 240,
    grid: '12×20' as const,
  },
  {
    id: 'p02',
    title: 'Phòng 02 - Gold Class',
    subtitle: 'Ghế sofa cao cấp',
    seats: 48,
    grid: null as null,
  },
  {
    id: 'p03',
    title: 'Phòng 03 - 4DX',
    subtitle: 'Trải nghiệm đa giác quan',
    seats: 120,
    grid: null as null,
  },
] as const;

const KIND_OPTIONS: { value: SeatKind; label: string }[] = [
  { value: 'standard', label: 'Thường (Standard)' },
  { value: 'maintenance', label: 'Bảo trì (Maintenance)' },
  { value: 'broken', label: 'Hỏng (Broken)' },
];

function cloneSeatRows(rows: { row: string; kinds: SeatKind[] }[]) {
  return rows.map((r) => ({ row: r.row, kinds: [...r.kinds] }));
}

const INITIAL_ROWS: { row: string; kinds: SeatKind[] }[] = [
  { row: 'A', kinds: Array<SeatKind>(10).fill('standard') },
  {
    row: 'B',
    kinds: [
      'standard',
      'standard',
      'maintenance',
      'standard',
      'standard',
      'standard',
      'standard',
      'standard',
      'standard',
      'standard',
    ],
  },
  {
    row: 'E',
    kinds: ['standard', 'standard', 'standard', 'standard', 'standard', 'standard', 'standard', 'standard', 'standard', 'standard'],
  },
  {
    row: 'G',
    kinds: [
      'standard',
      'standard',
      'standard',
      'standard',
      'broken',
      'standard',
      'standard',
      'standard',
      'standard',
      'standard',
    ],
  },
];

function seatClass(kind: SeatKind, isSelected: boolean) {
  const base =
    'w-7 h-7 sm:w-9 sm:h-9 rounded-md cursor-pointer transition-all shrink-0';
  const hover = kind === 'standard' ? 'hover:ring-2 hover:ring-primary/40' : '';
  const selectedStyle = isSelected ? 'ring-2 ring-primary ring-offset-1' : '';
  switch (kind) {
    case 'maintenance':
      return `${base} bg-surface-variant ${hover} ${selectedStyle}`;
    case 'broken':
      return `${base} bg-error ${hover} ${selectedStyle}`;
    default:
      return `${base} bg-surface-container-high ${hover} ${selectedStyle}`;
  }
}

export function AdminRoomSeatPage() {
  const [roomIndex, setRoomIndex] = useState(0);
  const [seatRows, setSeatRows] = useState(() => cloneSeatRows(INITIAL_ROWS));
  const [selected, setSelected] = useState<{ r: number; c: number }>({ r: 2, c: 4 });
  const [pendingKind, setPendingKind] = useState<SeatKind>('standard');

  useEffect(() => {
    const row = seatRows[selected.r];
    const k = row?.kinds[selected.c];
    if (k) setPendingKind(k);
  }, [selected.r, selected.c, seatRows]);

  const selectedMeta = useMemo(() => {
    const { r, c } = selected;
    const row = seatRows[r];
    if (!row) return null;
    const kind = row.kinds[c];
    const shortLabel = `${row.row}${c + 1}`;
    const longLabel = `${row.row}${String(c + 1).padStart(2, '0')}`;
    const position = 'Tiêu chuẩn';
    return { shortLabel, longLabel, kind, position };
  }, [selected, seatRows]);

  function applyPendingKind() {
    setSeatRows((prev) => {
      const next = cloneSeatRows(prev);
      const row = next[selected.r];
      if (row) row.kinds[selected.c] = pendingKind;
      return next;
    });
  }

  return (
    <div className="bg-background font-body text-on-background min-h-screen selection:bg-primary-container selection:text-on-primary-container antialiased">
      <AdminHeader activeNav="cinemas" />

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl font-headline font-extrabold tracking-tight text-on-background mb-2">
            Quản lý Phòng &amp; Sơ đồ Ghế
          </h1>
          <p className="text-on-surface-variant max-w-2xl">
            Thiết lập kiến trúc không gian cho các rạp chiếu CineAura. Tinh chỉnh từng vị trí ghế ngồi để mang lại
            trải nghiệm tối ưu cho khán giả.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xl font-headline font-bold">Danh sách Phòng</h2>
              <button
                type="button"
                className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors"
                aria-label="Thêm phòng"
              >
                <span className="material-symbols-outlined">add_circle</span>
              </button>
            </div>
            <div className="space-y-4">
              {ROOMS.map((room, i) => {
                const active = i === roomIndex;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setRoomIndex(i)}
                    className={`w-full text-left p-6 rounded-xl transition-all ${
                      active
                        ? 'bg-surface-container-lowest border-l-4 border-primary shadow-sm'
                        : 'bg-surface-container-low hover:bg-surface-container-high cursor-pointer'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3
                          className={`font-bold text-lg ${active ? 'text-on-surface' : 'text-slate-700 dark:text-slate-300'}`}
                        >
                          {room.title}
                        </h3>
                        <p className="text-sm text-on-surface-variant">{room.subtitle}</p>
                      </div>
                      {active ? (
                        <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shrink-0">
                          Chọn
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <div className="flex items-center gap-1.5 text-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-base">event_seat</span>
                        <span>{room.seats} ghế</span>
                      </div>
                      {room.grid ? (
                        <div className="flex items-center gap-1.5 text-sm text-on-surface-variant">
                          <span className="material-symbols-outlined text-base">aspect_ratio</span>
                          <span>{room.grid}</span>
                        </div>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-8 shadow-sm border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10 pb-6 border-b border-surface-container">
              <div>
                <h2 className="text-2xl font-headline font-bold flex items-center gap-2 flex-wrap">
                  Sơ đồ: {ROOMS[roomIndex].title}
                  <span className="material-symbols-outlined text-primary" aria-hidden>
                    edit
                  </span>
                </h2>
                <p className="text-on-surface-variant">Cập nhật trạng thái từng ghế hoặc theo khu vực.</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-outline-variant rounded-xl hover:bg-surface-container-low transition-colors"
                >
                  <span className="material-symbols-outlined text-base">history</span>
                  Hoàn tác
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 px-6 py-2 text-sm font-bold bg-primary text-white rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95"
                >
                  <span className="material-symbols-outlined text-base">save</span>
                  Lưu cấu hình
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
              <div className="flex items-center gap-3 p-3 rounded-xl border-2 border-primary bg-primary/5">
                <div className="w-6 h-6 rounded bg-primary shrink-0" />
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-primary">CHỌN</p>
                  <p className="text-[10px] text-on-surface-variant">Active</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl border-2 border-transparent bg-surface-dim">
                <div className="w-6 h-6 rounded bg-surface-variant shrink-0" />
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-on-surface">BẢO TRÌ</p>
                  <p className="text-[10px] text-on-surface-variant">Maintenance</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl border-2 border-transparent bg-error/10">
                <div className="w-6 h-6 rounded bg-error shrink-0" />
                <div className="text-left min-w-0">
                  <p className="text-xs font-bold text-error">HỎNG</p>
                  <p className="text-[10px] text-on-surface-variant">Broken</p>
                </div>
              </div>
            </div>

            <div className="relative w-full h-12 mb-16 flex justify-center">
              <div className="w-4/5 h-2 bg-surface-container-high rounded-full absolute bottom-0 shadow-[0_-8px_20px_rgba(121,157,255,0.3)]" />
              <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-on-surface-variant opacity-50 absolute bottom-6">
                Màn hình / Screen
              </span>
            </div>

            <div className="flex flex-col items-center gap-4 overflow-x-auto hide-scrollbar pb-8">
              {seatRows.map((row, r) => (
                <div key={row.row} className="grid grid-cols-12 gap-2 sm:gap-3 min-w-[min(100%,28rem)]">
                  <div className="col-span-1 flex items-center justify-center font-bold text-surface-dim text-sm">
                    {row.row}
                  </div>
                  {row.kinds.map((kind, c) => {
                    const isSelected = selected.r === r && selected.c === c;
                    return (
                      <button
                        key={`${row.row}-${c}`}
                        type="button"
                        aria-label={`Ghế ${row.row}${c + 1}`}
                        onClick={() => setSelected({ r, c })}
                        className={seatClass(kind, isSelected)}
                      />
                    );
                  })}
                  <div className="col-span-1 flex items-center justify-center font-bold text-surface-dim text-sm">
                    {row.row}
                  </div>
                </div>
              ))}
            </div>

            {selectedMeta ? (
              <div className="mt-8 p-6 bg-surface-container-low rounded-xl flex flex-col md:flex-row justify-between items-stretch md:items-center gap-6">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-lg bg-tertiary flex items-center justify-center text-white font-bold shrink-0">
                    {selectedMeta.shortLabel}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-on-surface truncate">
                      Đang chọn: Ghế {selectedMeta.longLabel}
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Loại:{' '}
                      {selectedMeta.kind === 'maintenance'
                        ? 'Bảo trì'
                        : selectedMeta.kind === 'broken'
                          ? 'Hỏng'
                          : 'Thường'}{' '}
                      • Vị trí: {selectedMeta.position}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <span className="text-sm font-medium text-on-surface-variant sm:mr-2 shrink-0">
                    Chuyển trạng thái sang:
                  </span>
                  <div className="flex items-center gap-3 flex-wrap">
                    <select
                      className="bg-surface-container-lowest border-none rounded-lg text-sm font-medium px-4 py-2 ring-1 ring-outline-variant/30 min-w-0 flex-1 sm:flex-initial"
                      value={pendingKind}
                      onChange={(e) => setPendingKind(e.target.value as SeatKind)}
                      aria-label="Loại ghế mới"
                    >
                      {KIND_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={applyPendingKind}
                      className="p-2 bg-primary text-white rounded-lg hover:bg-primary-dim transition-colors shrink-0"
                      aria-label="Áp dụng loại ghế"
                    >
                      <span className="material-symbols-outlined">check</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </main>

      <footer className="w-full py-12 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0">
          <div className="space-y-4">
            <div className="text-lg font-bold text-slate-900 dark:text-white font-headline">CineAura Bright</div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-body leading-relaxed">
              Hệ thống quản lý rạp chiếu phim hàng đầu, mang lại ánh hào quang của sự thuần khiết cho mọi trải
              nghiệm điện ảnh.
            </p>
          </div>
          <div className="flex flex-col gap-3 font-body text-sm">
            <span className="font-bold text-slate-900 dark:text-white mb-2">Hỗ trợ</span>
            <a
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all"
              href="#"
            >
              Chăm sóc khách hàng
            </a>
            <a
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all"
              href="#"
            >
              Điều khoản sử dụng
            </a>
          </div>
          <div className="flex flex-col gap-3 font-body text-sm">
            <span className="font-bold text-slate-900 dark:text-white mb-2">Phát triển</span>
            <a
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all"
              href="#"
            >
              Hợp tác phát triển
            </a>
            <a
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 underline-offset-4 hover:underline transition-all"
              href="#"
            >
              Chính sách bảo mật
            </a>
          </div>
          <div className="space-y-4">
            <span className="font-bold text-slate-900 dark:text-white font-headline">Theo dõi chúng tôi</span>
            <div className="flex gap-4">
              <button
                type="button"
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                aria-label="Chia sẻ"
              >
                <span className="material-symbols-outlined text-base">share</span>
              </button>
              <button
                type="button"
                className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                aria-label="Email"
              >
                <span className="material-symbols-outlined text-base">mail</span>
              </button>
            </div>
          </div>
        </div>
        <div className="mt-12 text-center text-xs text-slate-400 border-t border-slate-200/50 dark:border-slate-800/50 pt-6 font-body">
          © 2026 CineAura Bright. Hào quang của sự thuần khiết.
        </div>
      </footer>
    </div>
  );
}
