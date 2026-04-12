import React from 'react';

export const AdminFooter: React.FC = () => {
  return (
    <footer className="w-full py-12 border-t border-surface-container-low bg-surface-container-lowest mt-12 relative z-0">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 px-6 max-w-7xl mx-auto space-y-8 lg:space-y-0 text-left">
        <div className="space-y-4">
          <div className="text-lg font-bold text-on-surface font-headline">Trạm Phim Admin</div>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Hệ thống quản lý rạp chiếu phim hiện đại, cung cả công cụ quản trị mạnh mẽ và báo cáo chính xác cho Trạm Phim.
          </p>
        </div>
        
        <div className="flex flex-col gap-3 text-sm">
          <span className="font-bold text-on-surface mb-2 uppercase tracking-widest text-[11px]">Hệ thống</span>
          <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="/admin">Tổng quan</a>
          <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="/admin/doanh-thu">Báo cáo doanh thu</a>
          <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Thiết lập bảo mật</a>
        </div>
        
        <div className="flex flex-col gap-3 text-sm">
          <span className="font-bold text-on-surface mb-2 uppercase tracking-widest text-[11px]">Hỗ trợ kỹ thuật</span>
          <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Tài liệu hướng dẫn</a>
          <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Báo cáo lỗi hệ thống</a>
          <a className="text-on-surface-variant hover:text-primary underline-offset-4 hover:underline transition-all" href="#">Trung tâm điều hành</a>
        </div>
        
        <div className="space-y-4">
          <span className="font-bold text-on-surface mb-2 uppercase tracking-widest text-[11px] block">Liên hệ quản trị</span>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors text-on-surface-variant">
              <span className="material-symbols-outlined text-base">support_agent</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors text-on-surface-variant">
              <span className="material-symbols-outlined text-base">mail</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors text-on-surface-variant">
              <span className="material-symbols-outlined text-base">notifications</span>
            </div>
          </div>
          <p className="text-[12px] text-on-surface-variant/80 font-medium italic">
            Phiên bản hệ thống: v2.4.0-Stable
          </p>
        </div>
      </div>
      
      <div className="mt-12 text-center text-xs text-on-surface-variant/50 border-t border-surface-container-low pt-6">
        © 2026 Trạm Phim Control Panel. Toàn bộ dữ liệu được quản trị bảo mật.
      </div>
    </footer>
  );
};
