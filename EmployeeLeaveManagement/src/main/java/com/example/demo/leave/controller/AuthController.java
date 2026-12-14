
package com.example.demo.leave.controller;

import com.example.demo.leave.entity.Employee;
import com.example.demo.leave.repository.EmployeeRepository;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
    origins = {
        "http://localhost:5173",
        "https://employee-leave-management-4-ai0j.onrender.com"
    },
    allowCredentials = "true"
)
public class AuthController {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder) {

        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Employee / Admin Login
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> request,
            HttpSession session) {

        String email = request.get("email");
        String password = request.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email and password are required"));
        }

        Employee employee = employeeRepository.findByEmail(email.trim())
                .orElse(null);

        if (employee == null
                || employee.getPassword() == null
                || !passwordEncoder.matches(password, employee.getPassword())) {

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid email or password"));
        }

        // Store logged-in employee details in session
        session.setAttribute("employeeId", employee.getId());
        session.setAttribute("role", employee.getRole());

        Map<String, Object> user = getUserDetails(employee);

        return ResponseEntity.ok(Map.of(
                "token", "",
                "user", user
        ));
    }

    // Get Logged-in User
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(HttpSession session) {

        Long employeeId = (Long) session.getAttribute("employeeId");

        if (employeeId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login"));
        }

        Employee employee = employeeRepository.findById(employeeId)
                .orElse(null);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "User not found"));
        }

        return ResponseEntity.ok(Map.of(
                "user", getUserDetails(employee)
        ));
    }

    // Employee Account Activation
    @PostMapping("/activate")
    public ResponseEntity<?> activateAccount(
            @RequestBody Map<String, String> request) {

        String token = request.get("token");
        String password = request.get("password");

        if (token == null || token.isBlank()
                || password == null || password.isBlank()) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Token and password are required"));
        }

        if (password.length() < 8) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                            "Password must contain at least 8 characters"));
        }

        Employee employee = employeeRepository.findAll()
                .stream()
                .filter(e -> token.equals(e.getActivationToken()))
                .findFirst()
                .orElse(null);

        if (employee == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Invalid activation token"));
        }

        if (employee.isAccountActivated()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Account already activated"));
        }

        employee.setPassword(passwordEncoder.encode(password));
        employee.setAccountActivated(true);
        employee.setActivationToken(null);

        employeeRepository.save(employee);

        return ResponseEntity.ok(
                Map.of("message",
                        "Account activated successfully. You can now login.")
        );
    }

    // Logout
    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {

        session.invalidate();

        return ResponseEntity.ok(
                Map.of("message", "Logout successful")
        );
    }

    // Common User Details
    private Map<String, Object> getUserDetails(Employee employee) {

        Map<String, Object> user = new HashMap<>();

        user.put("id", employee.getId());
        user.put("employeeId", employee.getEmployeeId());
        user.put("name", employee.getName());
        user.put("email", employee.getEmail());
        user.put("role", employee.getRole());
        user.put("department", employee.getDepartment());
        user.put("designation", employee.getDesignation());

        return user;
    }
}
