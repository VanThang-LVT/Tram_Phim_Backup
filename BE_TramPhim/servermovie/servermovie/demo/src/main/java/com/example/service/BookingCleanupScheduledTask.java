package com.example.service;

import java.time.LocalDateTime;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.example.repository.BookingRepository;

@Component
public class BookingCleanupScheduledTask {

    private static final Logger log = LoggerFactory.getLogger(BookingCleanupScheduledTask.class);
    private static final long PENDING_HOLD_MINUTES = 10L;

    @Autowired
    private BookingRepository bookingRepository;

    /**
     * Chạy mỗi phút để dọn dẹp các đơn đặt vé (Booking) ở trạng thái Pending 
     * mà quá 5 phút chưa thanh toán.
     */
    @Scheduled(fixedRate = 60000) // 1 phút = 60.000 ms
    public void cleanupExpiredBookings() {
        LocalDateTime expiredBefore = LocalDateTime.now().minusMinutes(PENDING_HOLD_MINUTES);
        
        log.debug("Bắt đầu dọn dẹp đơn đặt vé hết hạn (Pending trước {})", expiredBefore);
        
        int cancelledCount = bookingRepository.cancelExpiredPendingBookings(expiredBefore);
        
        if (cancelledCount > 0) {
            log.info("Đã tự động hủy {} đơn đặt vé quá hạn 5 phút.", cancelledCount);
        }
    }
}
