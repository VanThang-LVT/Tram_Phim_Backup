package com.example.service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.example.entity.Booking;
import com.example.entity.Ticket;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    @Value("${app.mail.sender-name}")
    private String senderName;

    @Async
    public void sendTicketEmail(Booking booking) {
        if (booking == null || booking.getUser() == null || booking.getUser().getEmail() == null) {
            log.warn("EmailService: Booking hoặc Email khách hàng trống, không thể gửi mail.");
            return;
        }

        String recipientEmail = booking.getUser().getEmail();
        log.info("EmailService: Đang chuẩn bị gửi email vé cho {} (Đơn #{})", recipientEmail, booking.getBooking_id());

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail, senderName);
            helper.setTo(recipientEmail);
            helper.setSubject("🎫 Vé xem phim của bạn - Trạm Phim #" + booking.getBooking_id());

            String htmlContent = buildTicketHtml(booking);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("EmailService: Đã gửi email vé THÀNH CÔNG cho đơn #{}", booking.getBooking_id());
        } catch (Exception e) {
            log.error("EmailService: THẤT BẠI khi gửi email cho đơn #{}. Lỗi: {}", booking.getBooking_id(), e.getMessage());
            if (e.getCause() != null) {
                log.error("EmailService: Nguyên nhân gốc: {}", e.getCause().getMessage());
            }
        }
    }

    private String buildTicketHtml(Booking booking) {
        var st = booking.getShowtime();
        var movie = st.getMovie();
        var room = st.getRoom();
        
        // Lấy danh sách số ghế
        List<Ticket> tickets = booking.getTickets();
        String seatNumbers = (tickets != null) 
            ? tickets.stream()
                .map(t -> t.getSeat() != null ? t.getSeat().getSeat_number() : "?")
                .collect(Collectors.joining(", "))
            : "Chưa rõ";

        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        DateTimeFormatter timeFmt = DateTimeFormatter.ofPattern("HH:mm");

        String showDateStr = st.getShow_date().format(dateFmt);
        String startTimeStr = st.getStart_time().format(timeFmt);

        return "<html>" +
               "<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>" +
               "  <div style='max-width: 600px; margin: 20px auto; border: 1px solid #ddd; border-radius: 10px; overflow: hidden;'>" +
               "    <div style='background-color: #2563eb; color: #fff; padding: 20px; text-align: center;'>" +
               "      <h1 style='margin: 0;'>TRẠM PHIM</h1>" +
               "      <p style='margin: 5px 0 0;'>Cảm ơn bạn đã lựa chọn chúng tôi!</p>" +
               "    </div>" +
               "    <div style='padding: 30px;'>" +
               "      <h2 style='color: #2563eb; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;'>Thông tin vé của bạn</h2>" +
               "      <p>Chào <strong>" + booking.getUser().getFull_name() + "</strong>,</p>" +
               "      <p>Thanh toán của bạn cho đơn hàng <strong>#" + booking.getBooking_id() + "</strong> đã thành công. Dưới đây là chi tiết vé xem phim của bạn:</p>" +
               "      <table style='width: 100%; border-collapse: collapse; margin-top: 20px;'>" +
               "        <tr><td style='padding: 8px 0; color: #666;'>Phim:</td><td style='padding: 8px 0; font-weight: bold;'>" + movie.getTitle() + "</td></tr>" +
               "        <tr><td style='padding: 8px 0; color: #666;'>Ngày chiếu:</td><td style='padding: 8px 0; font-weight: bold;'>" + showDateStr + "</td></tr>" +
               "        <tr><td style='padding: 8px 0; color: #666;'>Giờ chiếu:</td><td style='padding: 8px 0; font-weight: bold; text-color: #2563eb;'>" + startTimeStr + "</td></tr>" +
               "        <tr><td style='padding: 8px 0; color: #666;'>Phòng chiếu:</td><td style='padding: 8px 0; font-weight: bold;'>" + room.getRoom_name() + "</td></tr>" +
               "        <tr><td style='padding: 8px 0; color: #666;'>Ghế:</td><td style='padding: 8px 0; font-weight: bold; color: #ef4444;'>" + seatNumbers + "</td></tr>" +
               "        <tr><td style='padding: 8px 0; color: #666;'>Tổng tiền:</td><td style='padding: 8px 0; font-weight: bold;'>" + String.format("%,.0f", booking.getTotal_price()) + " VNĐ</td></tr>" +
               "      </table>" +
               "      <div style='margin-top: 30px; padding: 15px; background-color: #fefce8; border: 1px solid #fef08a; border-radius: 8px; font-size: 14px;'>" +
               "        <strong>Lưu ý:</strong> Vui lòng trình email này tại quầy vé để nhận vé vật lý hoặc vào rạp. Suất chiếu bắt đầu đúng giờ, bạn nên đến trước 15 phút." +
               "      </div>" +
               "    </div>" +
               "    <div style='background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #999;'>" +
               "      <p>Đây là email tự động, vui lòng không trả lời. <br/> Trạm Phim - 123 Đường Điện Ảnh, TP.HCM</p>" +
               "    </div>" +
               "  </div>" +
               "</body>" +
               "</html>";
    }
}
