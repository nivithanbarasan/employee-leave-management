
package com.example.demo.leave.controller;

import com.example.demo.leave.entity.Employee;
import com.example.demo.leave.entity.Leave;
import com.example.demo.leave.repository.EmployeeRepository;
import com.example.demo.leave.repository.LeaveRepository;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;
import java.util.List;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/employee")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "https://employee-leave-management-4-ai0j.onrender.com"
    },
    allowCredentials = "true"
)
public class EmployeeController {

    private final EmployeeRepository employeeRepository;
    private final LeaveRepository leaveRepository;

    public EmployeeController(
            EmployeeRepository employeeRepository,
            LeaveRepository leaveRepository) {

        this.employeeRepository = employeeRepository;
        this.leaveRepository = leaveRepository;
    }

    // Employee Profile
    @GetMapping("/profile")
    public ResponseEntity<?> getProfile(HttpSession session) {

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

        return ResponseEntity.ok(createProfile(employee));
    }

    // Employee Dashboard
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(HttpSession session) {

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

        List<Leave> leaves = leaveRepository.findByEmployee(employee);

        int pendingRequests = 0;
        int approvedRequests = 0;
        int rejectedRequests = 0;

        List<Map<String, Object>> recentRequests = new ArrayList<>();

        for (Leave leave : leaves) {

            String status = leave.getStatus();

            if ("PENDING".equalsIgnoreCase(status)) {
                pendingRequests++;
            } else if ("APPROVED".equalsIgnoreCase(status)) {
                approvedRequests++;
            } else if ("REJECTED".equalsIgnoreCase(status)) {
                rejectedRequests++;
            }

            Map<String, Object> request = new HashMap<>();

            request.put("id", leave.getId());
            request.put("leaveType", leave.getLeaveType());
            request.put("startDate", leave.getStartDate());
            request.put("endDate", leave.getEndDate());
            request.put("numberOfDays", leave.getNumberOfDays());
            request.put("reason", leave.getReason());
            request.put("status", leave.getStatus());
            request.put("rejectionRemarks",
                    leave.getRejectionRemarks() == null
                            ? ""
                            : leave.getRejectionRemarks());

            recentRequests.add(request);
        }

        int casual = employee.getCasualLeaveBalance();
        int sick = employee.getSickLeaveBalance();
        int earned = employee.getEarnedLeaveBalance();

        int total = casual + sick + earned;

        Map<String, Object> profile = createProfile(employee);

        profile.put("totalLeaveBalance", total);

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("profile", profile);
        dashboard.put("totalLeaveBalance", total);

        dashboard.put("availableCasualLeave", casual);
        dashboard.put("availableSickLeave", sick);
        dashboard.put("availableEarnedLeave", earned);

        dashboard.put("pendingRequests", pendingRequests);
        dashboard.put("approvedRequests", approvedRequests);
        dashboard.put("rejectedRequests", rejectedRequests);

        dashboard.put("recentRequests", recentRequests);

        return ResponseEntity.ok(dashboard);
    }

    // Create Employee Profile Response
    private Map<String, Object> createProfile(Employee employee) {

        Map<String, Object> profile = new HashMap<>();

        profile.put("id", employee.getId());
        profile.put("employeeId", employee.getEmployeeId());
        profile.put("name", employee.getName());
        profile.put("email", employee.getEmail());
        profile.put("role", employee.getRole());
        profile.put("department", employee.getDepartment());
        profile.put("designation", employee.getDesignation());

        profile.put("casualLeaveBalance",
                employee.getCasualLeaveBalance());

        profile.put("sickLeaveBalance",
                employee.getSickLeaveBalance());

        profile.put("earnedLeaveBalance",
                employee.getEarnedLeaveBalance());

        profile.put("totalLeaveBalance",
                employee.getCasualLeaveBalance()
                + employee.getSickLeaveBalance()
                + employee.getEarnedLeaveBalance());

        return profile;
    }
}
