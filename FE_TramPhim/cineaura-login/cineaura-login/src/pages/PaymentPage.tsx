import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  buildVietQrImageUrl,
  fetchBookingStatus,
  isBookingPaidStatus,
  isPaymentUsable,
  markPaymentFlowAsPaidInStorage,
  PAYMENT_FLOW_STORAGE_KEY,
  type PaymentFlowState,
} from '../api/bookings';
import { getStoredSession } from '../auth/session';

function readStoredPaymentFlow(): PaymentFlowState | null {
  try {
    const s = sessionStorage.getItem(PAYMENT_FLOW_STORAGE_KEY);
    if (!s) return null;
    const o = JSON.parse(s) as PaymentFlowState;
    if (o?.bookingId != null && isPaymentUsable(o.payment, o.totalPrice)) return o;
  } catch {
    /* ignore */
  }
  return null;
}

function formatMoney(n: number) {
  return n.toLocaleString('vi-VN', { maximumFractionDigits: 0 });
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const state = useMemo((): PaymentFlowState | null => {
    const fromNav = location.state as PaymentFlowState | null;
    if (fromNav?.bookingId != null && isPaymentUsable(fromNav.payment, fromNav.totalPrice)) return fromNav;
    return readStoredPaymentFlow();
  }, [location.key, location.state]);

  const [copied, setCopied] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  /** Đặt khi GET /api/bookings/:id/status trả Paid (sau webhook SePay) */
  const [webhookPaid, setWebhookPaid] = useState<{ paidAt?: string } | null>(() =>
    state?.paymentConfirmed ? { paidAt: state.paidAt } : null,
  );
  const [bookingCancelled, setBookingCancelled] = useState(false);
  const [pollAuthHint, setPollAuthHint] = useState<string | null>(null);
  const [pollTimedOut, setPollTimedOut] = useState(false);

  useEffect(() => {
    if (state?.paymentConfirmed && webhookPaid == null) {
      setWebhookPaid({ paidAt: state.paidAt });
    }
  }, [state?.paymentConfirmed, state?.paidAt, webhookPaid]);

  useEffect(() => {
    if (state?.bookingId == null) return;
    try {
      const prevRaw = sessionStorage.getItem(PAYMENT_FLOW_STORAGE_KEY);
      let merged: PaymentFlowState = { ...state };
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as PaymentFlowState;
        if (prev.bookingId === state.bookingId && prev.paymentConfirmed) {
          merged = { ...merged, paymentConfirmed: true, paidAt: prev.paidAt ?? merged.paidAt };
        }
      }
      if (webhookPaid != null) {
        merged = { ...merged, paymentConfirmed: true, paidAt: webhookPaid.paidAt ?? merged.paidAt };
      }
      sessionStorage.setItem(PAYMENT_FLOW_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      /* ignore */
    }
  }, [state, webhookPaid]);

  useEffect(() => {
    const id = state?.bookingId;
    if (id == null || webhookPaid != null || bookingCancelled) return;

    let stopped = false;
    let attempts = 0;
    const maxAttempts = 200;

    const tick = async () => {
      if (stopped) return;
      attempts += 1;
      if (attempts > maxAttempts) {
        setPollTimedOut(true);
        return;
      }
      try {
        const st = await fetchBookingStatus(id);
        if (stopped) return;
        const raw = st.status?.trim().toLowerCase() ?? '';
        if (isBookingPaidStatus(st.status)) {
          setWebhookPaid({ paidAt: st.paidAt });
          markPaymentFlowAsPaidInStorage(id, st.paidAt);
          return;
        }
        if (raw === 'cancelled') {
          setBookingCancelled(true);
          return;
        }
      } catch (e) {
        if (stopped) return;
        if (e instanceof Error && e.message === 'UNAUTHORIZED') {
          setPollAuthHint('Đăng nhập để trang tự chuyển sang “thanh toán thành công” khi SePay gửi webhook.');
          return;
        }
      }
      if (!stopped) window.setTimeout(tick, 3000);
    };

    void tick();
    return () => {
      stopped = true;
    };
  }, [state?.bookingId, webhookPaid, bookingCancelled]);

  const displayQrUrl = useMemo(() => {
    if (!state?.payment) return undefined;
    return buildVietQrImageUrl(state.payment, state.totalPrice);
  }, [state]);

  useEffect(() => {
    setQrFailed(false);
  }, [displayQrUrl]);

  const payment = state?.payment;
  const bookingId = state?.bookingId;
  const total = state?.totalPrice ?? payment?.amount ?? 0;

  const flashCopied = useCallback((key: string) => {
    setCopied(key);
    window.setTimeout(() => setCopied(null), 2000);
  }, []);

  const onCopy = useCallback(
    async (key: string, text: string | undefined) => {
      if (!text) return;
      const ok = await copyText(text);
      if (ok) flashCopied(key);
    },
    [flashCopied],
  );

  const backTo = useMemo(() => {
    if (state?.movieId) return `/phim/${state.movieId}`;
    return '/phim';
  }, [state?.movieId]);

  if (!state || !bookingId || !payment || !isPaymentUsable(payment, state.totalPrice)) {
    return (
      <div className="min-h-screen bg-surface font-body text-on-surface flex flex-col items-center justify-center gap-4 px-8 pb-24">
        <span className="material-symbols-outlined text-5xl text-outline">payments</span>
        <p className="text-center text-on-surface-variant max-w-md">
          Không có thông tin thanh toán. Có thể bạn đã tải lại trang hoặc liên kết không hợp lệ. Vui lòng chọn ghế và
          đặt vé lại.
        </p>
        <Link
          to="/phim"
          className="text-primary font-headline font-bold underline underline-offset-2"
        >
          Về danh sách phim
        </Link>
      </div>
    );
  }

  const userEmail = getStoredSession()?.email || 'email của bạn';

  if (webhookPaid != null) {
    return (
      <div className="bg-surface font-body text-on-surface min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
        {/* Premium Background Elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/15 blur-[120px] rounded-full animate-blob pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-tertiary/10 blur-[100px] rounded-full animate-blob animation-delay-2000 pointer-events-none" />
        
        <main className="relative z-10 w-full max-w-xl px-6 py-12 flex flex-col items-center">
          <div className="relative mb-10">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-150 animate-pulse" />
            <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-primary to-primary-fixed flex items-center justify-center shadow-2xl shadow-primary/40 transform hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-5xl text-on-primary animate-bounce-slow">
                check_circle
              </span>
            </div>
          </div>

          <div className="space-y-4 text-center">
            <h1 className="font-headline text-4xl sm:text-5xl font-black tracking-tight bg-gradient-to-r from-primary to-primary-fixed bg-clip-text text-transparent">
              Tuyệt vời!
            </h1>
            <p className="text-xl font-bold text-on-surface">Thanh toán thành công</p>
            
            <div className="glass-card mt-8 p-6 rounded-3xl border border-white/20 bg-white/40 backdrop-blur-xl shadow-xl">
              <p className="text-on-surface-variant leading-relaxed">
                Vé cho đơn hàng <span className="font-bold text-primary">#{bookingId}</span> của bạn đã được xác nhận.
              </p>
              <div className="h-px bg-surface-container-high/30 my-4" />
              <p className="text-sm font-medium flex flex-wrap items-center justify-center gap-2">
                <span className="material-symbols-outlined text-primary text-sm">mail</span>
                <span>Vé đã được gửi về email:</span>
                <span className="text-primary font-bold">{userEmail}</span>
              </p>
              <p className="text-[11px] text-on-surface-variant mt-3 italic">
                (Vui lòng kiểm tra cả hòm thư rác nếu không thấy email)
              </p>
            </div>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={backTo}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary-fixed text-on-primary font-headline font-bold py-4 px-10 rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-1 active:translate-y-0 transition-all duration-300"
              >
                <span>Xem chi tiết phim</span>
                <span className="material-symbols-outlined text-xl">movie</span>
              </Link>
              <Link 
                to="/phim" 
                className="text-sm font-bold text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1 group"
              >
                Tiếp tục xem phim khác
                <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (bookingCancelled) {
    return (
      <div className="min-h-screen bg-surface font-body text-on-surface flex flex-col items-center justify-center gap-4 px-8 pb-24">
        <span className="material-symbols-outlined text-5xl text-outline">event_busy</span>
        <p className="text-center font-headline font-bold text-lg">Đơn không còn ở trạng thái chờ thanh toán</p>
        <p className="text-center text-on-surface-variant text-sm max-w-md">
          Có thể đơn đã hết hạn hoặc đã hủy. Vui lòng đặt vé lại.
        </p>
        <Link to={backTo} className="text-primary font-bold underline">
          Quay lại
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-surface font-body text-on-surface min-h-screen pb-28 relative">
      <div className="absolute top-[-5%] right-[-5%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[20%] left-[-5%] w-[30%] h-[30%] bg-tertiary/5 blur-[100px] rounded-full pointer-events-none" />

      <header className="sticky top-0 z-50 bg-white/60 backdrop-blur-xl border-b border-surface-container-high/30">
        <div className="flex justify-between items-center px-4 sm:px-8 py-5 max-w-4xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(backTo)}
              className="w-12 h-12 flex items-center justify-center rounded-2xl bg-surface-container-low hover:bg-surface-container hover:scale-105 active:scale-95 transition-all shrink-0"
              aria-label="Quay lại"
            >
              <span className="material-symbols-outlined text-on-surface">arrow_back</span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-lg sm:text-xl font-black tracking-tight text-on-surface">
                Thanh toán
              </h1>
              <p className="text-[11px] sm:text-xs text-on-surface-variant font-bold uppercase tracking-wider">
                Đơn #{bookingId}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-8 pt-8 space-y-8 relative z-10">
        {/* Progress Notification */}
        <div className="rounded-3xl border border-primary/20 bg-primary/5 p-4 flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/20 blur-lg rounded-full animate-ping" />
            <span className="material-symbols-outlined text-primary relative z-10 animate-spin-slow">sync</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-on-surface">Đang chờ cổng thanh toán SePay...</p>
            <p className="text-[11px] text-on-surface-variant font-medium">Hệ thống sẽ tự động xác nhận đơn ngay khi nhận được tiền.</p>
          </div>
        </div>

        {pollAuthHint && (
          <div className="rounded-2xl border border-error/25 bg-error/5 px-4 py-3 text-sm text-error-dim animate-pulse">{pollAuthHint}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Left Column: Details */}
          <div className="lg:col-span-3 space-y-8">
            <section className="rounded-[40px] bg-white border border-surface-container-high/20 shadow-2xl shadow-surface-dim/40 overflow-hidden">
              <div className="px-8 py-6 bg-gradient-to-r from-surface-container-low to-transparent border-b border-surface-container-high/20">
                <h2 className="font-headline font-black text-xl text-on-surface">Thông tin vé</h2>
                <div className="mt-2 text-sm font-medium text-primary flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">movie</span>
                  {state.movieTitle ?? '—'}
                </div>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-outline tracking-widest block mb-1">Thời gian</span>
                    <p className="text-sm font-bold text-on-surface">
                      {state.showDate ? state.showDate : '—'} 
                      {state.startTime ? ` • ${state.startTime}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-outline tracking-widest block mb-1">Định dạng</span>
                    <p className="text-sm font-bold text-on-surface">{state.formatLabel || 'Digital'}</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-outline tracking-widest block mb-1">Ghế đã chọn</span>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {state.seatLabels?.map(l => (
                        <span key={l} className="px-2.5 py-1 bg-surface-container-highest text-on-surface text-[10px] font-black rounded-lg border border-surface-container-high">
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-outline tracking-widest block mb-1">Số lượng</span>
                    <p className="text-sm font-bold text-on-surface">{payment.quantity || 1} vé</p>
                  </div>
                </div>

                <div className="h-px bg-surface-container-high/40" />
                
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-primary tracking-widest block mb-1">Thanh toán</span>
                    <span className="text-3xl font-black text-on-surface tracking-tighter">
                      {formatMoney(total)} <span className="text-sm font-bold text-primary">VND</span>
                    </span>
                  </div>
                  <div className="text-right text-[10px] font-bold text-on-surface-variant max-w-[120px] leading-tight">
                    * Giá đã bao gồm thuế và phí dịch vụ
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-[40px] bg-white border border-surface-container-high/20 shadow-xl shadow-surface-dim/20 p-8 space-y-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-secondary-container/30 flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary">account_balance</span>
                </div>
                <h2 className="font-headline font-black text-xl text-on-surface">Chuyển khoản</h2>
              </div>
              
              <div className="grid gap-4">
                <ModernField label="Ngân hàng" value={payment.bankName} icon="house" />
                <ModernField 
                  label="Số tài khoản" 
                  value={payment.accountNumber} 
                  icon="credit_card" 
                  onCopy={() => void onCopy('stk', payment.accountNumber)}
                  isCopied={copied === 'stk'}
                />
                <ModernField 
                  label="Chủ tài khoản" 
                  value={payment.accountHolder} 
                  icon="person" 
                  onCopy={() => void onCopy('name', payment.accountHolder)}
                  isCopied={copied === 'name'}
                />
                <ModernField 
                  label="Nội dung" 
                  value={payment.transferContent} 
                  icon="description" 
                  mono 
                  highlight
                  onCopy={() => void onCopy('nd', payment.transferContent)}
                  isCopied={copied === 'nd'}
                />
              </div>
            </section>
          </div>

          {/* Right Column: QR Code */}
          <div className="lg:col-span-2 sticky top-28">
            <section className="rounded-[40px] bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-8 text-center">
              <div className="mb-6">
                <h2 className="font-headline font-black text-xl text-primary">Mã QR VietQR</h2>
                <p className="text-[11px] text-on-surface-variant font-medium mt-1">Dùng App Ngân hàng quét để thanh toán nhanh</p>
              </div>

              <div className="relative group">
                <div className="absolute -inset-4 bg-primary/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative p-6 bg-white rounded-3xl shadow-2xl shadow-primary/20 border border-primary/10 flex flex-col items-center">
                  {!qrFailed && displayQrUrl ? (
                    <img
                      src={displayQrUrl}
                      alt="VietQR"
                      className="w-full aspect-square object-contain"
                      referrerPolicy="no-referrer"
                      onError={() => setQrFailed(true)}
                    />
                  ) : (
                    <div className="w-full aspect-square flex flex-col items-center justify-center gap-2 text-on-surface-variant text-sm px-4">
                      <span className="material-symbols-outlined text-5xl">qr_code_2</span>
                      <span className="font-medium leading-tight">Không tải được QR</span>
                    </div>
                  )}
                  
                  <div className="mt-4 flex flex-col items-center gap-2">
                    <span className="text-[10px] font-black text-primary tracking-widest uppercase">{payment.bankName}</span>
                    <a
                      href={displayQrUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-on-surface-variant hover:text-primary transition-colors flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-sm">open_in_new</span>
                      Mở mã QR trong tab mới
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-white/50 backdrop-blur-sm border border-white/40">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Số tiền thanh toán</p>
                <p className="text-xl font-black text-primary tracking-tight">
                  {formatMoney(total)} VNĐ
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-2xl shadow-[0_-15px_40px_-20px_rgba(0,0,0,0.1)] z-50 border-t border-surface-container-high/40 pb-safe">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row gap-4 sm:justify-between sm:items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center animate-pulse">
              <span className="material-symbols-outlined text-primary"> hourglass_top </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black text-primary tracking-widest block">Đang nạp dữ liệu</span>
              <p className="text-xs text-on-surface-variant font-medium">Vui lòng không đóng trình duyệt lúc này</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(readStoredPaymentFlow()?.movieId ? `/phim/${readStoredPaymentFlow()?.movieId}` : '/phim')}
            className="w-full sm:w-auto px-10 py-4 bg-on-surface text-surface rounded-2xl font-headline font-black text-sm hover:scale-105 active:scale-95 transition-all shadow-xl shadow-on-surface/10"
          >
            VỀ CHI TIẾT PHIM
          </button>
        </div>
      </footer>
    </div>
  );
}

function ModernField({ 
  label, 
  value, 
  icon, 
  onCopy, 
  isCopied, 
  mono, 
  highlight 
}: { 
  label: string; 
  value?: string; 
  icon: string;
  onCopy?: () => void;
  isCopied?: boolean;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="group">
      <div className="flex justify-between items-center mb-1.5 px-1">
        <span className="text-[10px] uppercase font-black text-outline tracking-widest">{label}</span>
        {isCopied && <span className="text-[10px] font-bold text-primary animate-in fade-in slide-in-from-right-2">Đã sao chép!</span>}
      </div>
      <div className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-300 ${highlight ? 'bg-primary/5 border-primary/20' : 'bg-surface-container-low/50 border-surface-container-high/40 group-hover:border-primary/30 group-hover:bg-white'}`}>
        <span className={`material-symbols-outlined text-lg ${highlight ? 'text-primary' : 'text-outline'}`}>{icon}</span>
        <span className={`flex-1 font-bold text-sm truncate ${mono ? 'font-mono tracking-tight text-primary' : 'text-on-surface'}`}>
          {value || '—'}
        </span>
        {onCopy && (
          <button 
            type="button" 
            onClick={onCopy}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-primary/10 text-outline group-hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-lg">content_copy</span>
          </button>
        )}
      </div>
    </div>
  );
}
