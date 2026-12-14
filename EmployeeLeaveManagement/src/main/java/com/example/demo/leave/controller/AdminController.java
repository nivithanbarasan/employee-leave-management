
package com.example.demo.leave.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.leave.entity.Employee;
import com.example.demo.leave.entity.Leave;
import com.example.demo.leave.repository.EmployeeRepository;
import com.example.demo.leave.repository.LeaveRepository;
import com.example.demo.leave.service.EmailService;

import jakarta.servlet.http.HttpSession;

import java.util.Map;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.UUID;
import java.util.Locale;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "https://employee-leave-management-4-ai0j.onrender.com"
    },
    allowCredentials = "true"
)
public class AdminController {

    private final EmployeeRepository employeeRepository;
    private final LeaveRepository leaveRepository;
    private final EmailService emailService;

    public AdminController(
            EmployeeRepository employeeRepository,
            LeaveRepository leaveRepository,
            EmailService emailService) {

        this.employeeRepository = employeeRepository;
        this.leaveRepository = leaveRepository;
        this.emailService = emailService;
    }

    // Check Admin Session
    private Employee getAdmin(HttpSession session) {

        Long adminId = (Long) session.getAttribute("employeeId");

        if (adminId == null) {
            return null;
        }

        Employee admin = employeeRepository.findById(adminId).orElse(null);

        if (admin == null || !"ADMIN".equalsIgnoreCase(admin.getRole())) {
            return null;
        }

        return admin;
    }

    // Admin Dashboard
    @GetMapping("/dashboard")
    public ResponseEntity<?> getAdminDashboard(HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Please login as admin"));
        }

        List<Leave> allLeaves = leaveRepository.findAll();

        long totalEmployees = employeeRepository.count();
        long totalLeaves = allLeaves.size();

        long pendingLeaves = 0;
        long approvedLeaves = 0;
        long rejectedLeaves = 0;

        List<Map<String, Object>> recentRequests = new ArrayList<>();

        for (Leave leave : allLeaves) {

            String status = leave.getStatus();

            if ("PENDING".equalsIgnoreCase(status)) {
                pendingLeaves++;
            } else if ("APPROVED".equalsIgnoreCase(status)) {
                approvedLeaves++;
            } else if ("REJECTED".equalsIgnoreCase(status)) {
                rejectedLeaves++;
            }

            recentRequests.add(createAdminLeaveResponse(leave));
        }

        // Show newest requests first
        recentRequests.sort((a, b) ->
                Long.compare(
                        ((Number) b.get("id")).longValue(),
                        ((Number) a.get("id")).longValue()
                )
        );

        // Keep only latest five requests
        if (recentRequests.size() > 5) {
            recentRequests = new ArrayList<>(
                    recentRequests.subList(0, 5)
            );
        }

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("totalEmployees", totalEmployees);
        dashboard.put("totalLeaveRequests", totalLeaves);
        dashboard.put("pendingRequests", pendingLeaves);
        dashboard.put("approvedRequests", approvedLeaves);
        dashboard.put("rejectedRequests", rejectedLeaves);
        dashboard.put("recentRequests", recentRequests);

        return ResponseEntity.ok(dashboard);
    }

    // Admin Add New Employee
    @PostMapping("/employees")
    public ResponseEntity<?> addEmployee(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        String name = request.get("name");
        String email = request.get("email");
        String department = request.get("department");
        String designation = request.get("designation");

        if (name == null || name.isBlank()
                || email == null || email.isBlank()
                || department == null || department.isBlank()
                || designation == null || designation.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "All employee details are required"));
        }

        email = email.trim().toLowerCase(Locale.ROOT);

        if (employeeRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email already exists"));
        }

        int nextNumber = employeeRepository.findAll().stream()
                .map(Employee::getEmployeeId)
                .filter(id -> id != null && id.matches("EMP\\d+"))
                .mapToInt(id -> Integer.parseInt(id.substring(3)))
                .max()
                .orElse(0) + 1;

        String generatedEmployeeId = String.format("EMP%03d", nextNumber);

        Employee employee = new Employee();

        employee.setEmployeeId(generatedEmployeeId);
        employee.setName(name.trim());
        employee.setEmail(email);
        employee.setDepartment(department.trim());
        employee.setDesignation(designation.trim());
        employee.setRole("EMPLOYEE");
        employee.setPassword(null);
        employee.setAccountActivated(false);

        String activationToken = UUID.randomUUID().toString();
        employee.setActivationToken(activationToken);

        employeeRepository.save(employee);

        Map<String, Object> response = new HashMap<>();

        response.put("message", "Employee created successfully");
        response.put("employeeId", employee.getEmployeeId());
        response.put("name", employee.getName());
        response.put("email", employee.getEmail());
        response.put("accountActivated", employee.isAccountActivated());
        response.put("activationToken", activationToken);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Admin View All Leave Requests
    @GetMapping("/leaves")
    public ResponseEntity<?> getAllLeaves(HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        List<Map<String, Object>> leaves = new ArrayList<>();

        for (Leave leave : leaveRepository.findAll()) {
            leaves.add(createAdminLeaveResponse(leave));
        }

        return ResponseEntity.ok(leaves);
    }

    // Admin Approve Leave
    @Transactional
    @PutMapping("/leaves/{id}/approve")
    public ResponseEntity<?> approveLeave(
            @PathVariable Long id,
            HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        Leave leave = leaveRepository.findById(id).orElse(null);

        if (leave == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Leave not found"));
        }

        if (!"PENDING".equalsIgnoreCase(leave.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Only pending leaves can be approved"));
        }

        Employee employee = leave.getEmployee();
        int days = leave.getNumberOfDays();
        String leaveType = leave.getLeaveType();

        if ("CASUAL".equalsIgnoreCase(leaveType)) {

            if (employee.getCasualLeaveBalance() < days) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Insufficient casual leave balance"));
            }

            employee.setCasualLeaveBalance(
                    employee.getCasualLeaveBalance() - days);

        } else if ("SICK".equalsIgnoreCase(leaveType)) {

            if (employee.getSickLeaveBalance() < days) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Insufficient sick leave balance"));
            }

            employee.setSickLeaveBalance(
                    employee.getSickLeaveBalance() - days);

        } else if ("EARNED".equalsIgnoreCase(leaveType)) {

            if (employee.getEarnedLeaveBalance() < days) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Insufficient earned leave balance"));
            }

            employee.setEarnedLeaveBalance(
                    employee.getEarnedLeaveBalance() - days);

        } else {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid leave type"));
        }

        employeeRepository.save(employee);

        leave.setStatus("APPROVED");
        leave.setRejectionRemarks(null);
        leaveRepository.save(leave);

        // Send Approval Email
        try {
            emailService.sendLeaveApproved(
                    employee.getEmail(),
                    employee.getName(),
                    leave.getLeaveType(),
                    leave.getStartDate().toString(),
                    leave.getEndDate().toString()
            );

            System.out.println("Approval email sent to: " + employee.getEmail());

        } catch (Exception e) {
            System.err.println("Approval email failed: " + e.getMessage());
        }

        Map<String, Object> response = new HashMap<>();

        response.put("id", leave.getId());
        response.put("status", leave.getStatus());
        response.put("rejectionRemarks", "");

        return ResponseEntity.ok(response);
    }

    // Admin Reject Leave
    @Transactional
    @PutMapping("/leaves/{id}/reject")
    public ResponseEntity<?> rejectLeave(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        Leave leave = leaveRepository.findById(id).orElse(null);

        if (leave == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Leave not found"));
        }

        if (!"PENDING".equalsIgnoreCase(leave.getStatus())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Only pending leaves can be rejected"));
        }

        String remarks = request.get("rejectionRemarks");

        if (remarks == null || remarks.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Rejection remarks required"));
        }

        leave.setStatus("REJECTED");
        leave.setRejectionRemarks(remarks.trim());

        leaveRepository.save(leave);

        Employee employee = leave.getEmployee();

        // Send Rejection Email
        try {
            emailService.sendLeaveRejected(
                    employee.getEmail(),
                    employee.getName(),
                    leave.getLeaveType(),
                    leave.getStartDate().toString(),
                    leave.getEndDate().toString(),
                    leave.getRejectionRemarks()
            );

            System.out.println("Rejection email sent to: " + employee.getEmail());

        } catch (Exception e) {
            System.err.println("Rejection email failed: " + e.getMessage());
        }

        Map<String, Object> response = new HashMap<>();

        response.put("id", leave.getId());
        response.put("status", leave.getStatus());
        response.put("rejectionRemarks", leave.getRejectionRemarks());

        return ResponseEntity.ok(response);
    }

    // Admin View All Employees
    @GetMapping("/employees")
    public ResponseEntity<?> getAllEmployees(HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        List<Map<String, Object>> employees = new ArrayList<>();

        for (Employee employee : employeeRepository.findAll()) {
            employees.add(createEmployeeResponse(employee));
        }

        return ResponseEntity.ok(employees);
    }

    // Admin View Employee By Database ID
    @GetMapping("/employees/{id}")
    public ResponseEntity<?> getEmployeeById(
            @PathVariable Long id,
            HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        Employee employee = employeeRepository.findById(id).orElse(null);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Employee not found"));
        }

        return ResponseEntity.ok(createEmployeeResponse(employee));
    }

    // Admin Update Employee Leave Balance
    @PutMapping("/employees/{id}/leave-balance")
    public ResponseEntity<?> updateLeaveBalance(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> request,
            HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        Employee employee = employeeRepository.findById(id).orElse(null);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Employee not found"));
        }

        Integer casual = request.get("casualLeaveBalance");
        Integer sick = request.get("sickLeaveBalance");
        Integer earned = request.get("earnedLeaveBalance");

        if (casual == null || sick == null || earned == null
                || casual < 0 || sick < 0 || earned < 0) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Enter valid leave balances"));
        }

        employee.setCasualLeaveBalance(casual);
        employee.setSickLeaveBalance(sick);
        employee.setEarnedLeaveBalance(earned);

        employeeRepository.save(employee);

        return ResponseEntity.ok(createEmployeeResponse(employee));
    }

    // Admin Leave Calendar
    @GetMapping("/leaves/calendar")
    public ResponseEntity<?> getAdminLeaveCalendar(HttpSession session) {

        Employee admin = getAdmin(session);

        if (admin == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied"));
        }

        List<Map<String, Object>> calendar = new ArrayList<>();

        for (Leave leave : leaveRepository.findAll()) {
            calendar.add(createAdminLeaveResponse(leave));
        }

        return ResponseEntity.ok(calendar);
    }

    // Common Admin Leave Response
    private Map<String, Object> createAdminLeaveResponse(Leave leave) {

        Map<String, Object> data = new HashMap<>();

        Employee employee = leave.getEmployee();

        data.put("id", leave.getId());

        if (employee != null) {
            data.put("employeeDbId", employee.getId());
            data.put("employeeId", employee.getEmployeeId());
            data.put("employeeName", employee.getName());
            data.put("employeeEmail", employee.getEmail());
            data.put("department", employee.getDepartment());
            data.put("designation", employee.getDesignation());
        }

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

    // Common Employee Response
    private Map<String, Object> createEmployeeResponse(Employee employee) {

        Map<String, Object> data = new HashMap<>();

        data.put("id", employee.getId());
        data.put("employeeId", employee.getEmployeeId());
        data.put("name", employee.getName());
        data.put("email", employee.getEmail());
        data.put("role", employee.getRole());
        data.put("department", employee.getDepartment());
        data.put("designation", employee.getDesignation());

        data.put("casualLeaveBalance", employee.getCasualLeaveBalance());
        data.put("sickLeaveBalance", employee.getSickLeaveBalance());
        data.put("earnedLeaveBalance", employee.getEarnedLeaveBalance());

        int total = employee.getCasualLeaveBalance()
                + employee.getSickLeaveBalance()
                + employee.getEarnedLeaveBalance();

        data.put("totalLeaveBalance", total);

        return data;
    }
}
