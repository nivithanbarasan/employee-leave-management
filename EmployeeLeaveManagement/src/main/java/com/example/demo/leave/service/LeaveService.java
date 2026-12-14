package com.example.demo.leave.service;

import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.leave.entity.Employee;
import com.example.demo.leave.entity.Leave;
import com.example.demo.leave.repository.LeaveRepository;

@Service
public class LeaveService {

    private final LeaveRepository leaveRepository;

    public LeaveService(LeaveRepository leaveRepository) {
        this.leaveRepository = leaveRepository;
    }

    public Leave applyLeave(Leave leave, Employee employee) {

        long days = ChronoUnit.DAYS.between(
                leave.getStartDate(),
                leave.getEndDate()) + 1;

        leave.setNumberOfDays((int) days);
        leave.setEmployee(employee);
        leave.setStatus("PENDING");

        return leaveRepository.save(leave);
    }

    public List<Leave> getEmployeeLeaves(Employee employee) {
        return leaveRepository.findByEmployee(employee);
    }

    public List<Leave> getAllLeaves() {
        return leaveRepository.findAll();
    }

    public Leave approveLeave(Long id) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));

        leave.setStatus("APPROVED");

        return leaveRepository.save(leave);
    }

    public Leave rejectLeave(Long id, String remarks) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));

        leave.setStatus("REJECTED");
        leave.setRejectionRemarks(remarks);

        return leaveRepository.save(leave);
    }
}
