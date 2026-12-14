
package com.example.demo.leave.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    // Leave Approved Email
    public void sendLeaveApproved(
            String employeeEmail,
            String employeeName,
            String leaveType,
            String startDate,
            String endDate) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(employeeEmail);
        message.setSubject("Your Leave Request Has Been Approved");

        message.setText(
                "Dear " + employeeName + ",\n\n" +
                "Your leave request has been APPROVED by Admin.\n\n" +
                "Leave Type: " + leaveType + "\n" +
                "Start Date: " + startDate + "\n" +
                "End Date: " + endDate + "\n\n" +
                "Regards,\nAdmin"
        );

        mailSender.send(message);
    }

    // Leave Rejected Email
    public void sendLeaveRejected(
            String employeeEmail,
            String employeeName,
            String leaveType,
            String startDate,
            String endDate,
            String remarks) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(employeeEmail);
        message.setSubject("Your Leave Request Has Been Rejected");

        message.setText(
                "Dear " + employeeName + ",\n\n" +
                "Your leave request has been REJECTED by Admin.\n\n" +
                "Leave Type: " + leaveType + "\n" +
                "Start Date: " + startDate + "\n" +
                "End Date: " + endDate + "\n" +
                "Reason: " + remarks + "\n\n" +
                "Regards,\nAdmin"
        );

        mailSender.send(message);
    }
}
