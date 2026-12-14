
package com.example.demo.leave.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;

import com.example.demo.leave.entity.Employee;
import com.example.demo.leave.entity.Leave;
import com.example.demo.leave.repository.EmployeeRepository;
import com.example.demo.leave.repository.LeaveRepository;

import jakarta.servlet.http.HttpSession;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;
import java.util.Set;

@RestController
@RequestMapping("/api/employee/leaves")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "https://employee-leave-management-4-ai0j.onrender.com"
    },
    allowCredentials = "true"
)
public class LeaveController {

    private final EmployeeRepository employeeRepository;
    private final LeaveRepository leaveRepository;

    public LeaveController(EmployeeRepository employeeRepository,
                           LeaveRepository leaveRepository) {
        this.employeeRepository = employeeRepository;
        this.leaveRepository = leaveRepository;
    }

    // Apply Leave
    @PostMapping
    public ResponseEntity<?> applyLeave(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        Long employeeId = (Long) session.getAttribute("employeeId");

        if (employeeId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login"));
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElse(null);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Employee not found"));
        }

        String leaveType = request.get("leaveType");
        String startDateText = request.get("startDate");
        String endDateText = request.get("endDate");
        String reason = request.get("reason");

        if (leaveType == null || startDateText == null
                || endDateText == null || reason == null
                || leaveType.isBlank() || startDateText.isBlank()
                || endDateText.isBlank() || reason.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "All fields are required"));
        }

        leaveType = leaveType.trim().toUpperCase(Locale.ROOT);

        Set<String> validLeaveTypes =
                Set.of("CASUAL", "SICK", "EARNED");

        if (!validLeaveTypes.contains(leaveType)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid leave type"));
        }

        LocalDate startDate;
        LocalDate endDate;

        try {
            startDate = LocalDate.parse(startDateText);
            endDate = LocalDate.parse(endDateText);

        } catch (DateTimeParseException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Invalid date format. Use YYYY-MM-DD"));
        }

        if (endDate.isBefore(startDate)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "End date cannot be before start date"));
        }

        if (startDate.isBefore(LocalDate.now())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Cannot apply leave for past dates"));
        }

        List<Leave> existingLeaves =
                leaveRepository.findByEmployee(employee);

        for (Leave existingLeave : existingLeaves) {

            String status = existingLeave.getStatus();

            if ("PENDING".equalsIgnoreCase(status)
                    || "APPROVED".equalsIgnoreCase(status)) {

                boolean overlapping =
                        !startDate.isAfter(existingLeave.getEndDate())
                        && !endDate.isBefore(existingLeave.getStartDate());

                if (overlapping) {
                    return ResponseEntity.badRequest()
                            .body(Map.of("message",
                                    "You already have a pending or approved leave for these dates"));
                }
            }
        }

        Leave leave = new Leave();

        leave.setLeaveType(leaveType);
        leave.setStartDate(startDate);
        leave.setEndDate(endDate);
        leave.setReason(reason.trim());
        leave.setEmployee(employee);

        int numberOfDays = (int) (
                ChronoUnit.DAYS.between(startDate, endDate) + 1
        );

        leave.setNumberOfDays(numberOfDays);
        leave.setStatus("PENDING");

        Leave savedLeave = leaveRepository.save(leave);

        Map<String, Object> response = createLeaveResponse(savedLeave);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Employee Leave History
    @GetMapping
    public ResponseEntity<?> getLeaveHistory(HttpSession session) {

        Long employeeId = (Long) session.getAttribute("employeeId");

        if (employeeId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login"));
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElse(null);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Employee not found"));
        }

        List<Map<String, Object>> history = new ArrayList<>();

        for (Leave leave : leaveRepository.findByEmployee(employee)) {
            history.add(createLeaveResponse(leave));
        }

        return ResponseEntity.ok(history);
    }

    // Employee Leave Calendar
    @GetMapping("/calendar")
    public ResponseEntity<?> getLeaveCalendar(HttpSession session) {

        Long employeeId = (Long) session.getAttribute("employeeId");

        if (employeeId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login"));
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElse(null);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Employee not found"));
        }

        List<Map<String, Object>> calendar = new ArrayList<>();

        for (Leave leave : leaveRepository.findByEmployee(employee)) {
            calendar.add(createLeaveResponse(leave));
        }

        return ResponseEntity.ok(calendar);
    }

    // Common Leave Response
    private Map<String, Object> createLeaveResponse(Leave leave) {

        Map<String, Object> data = new HashMap<>();

        data.put("id", leave.getId());
        data.put("leaveType", leave.getLeaveType());
        data.put("startDate", leave.getStartDate());
        data.put("endDate", leave.getEndDate());
        data.put("numberOfDays", leave.getNumberOfDays());
        data.put("reason", leave.getReason());
        data.put("status", leave.getStatus());

        data.put("rejectionRemarks",
                leave.getRejectionRemarks() == null
                        ? ""
                        : leave.getRejectionRemarks());

        return data;
    }
}
