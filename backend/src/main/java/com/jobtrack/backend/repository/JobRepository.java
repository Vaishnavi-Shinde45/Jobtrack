package com.jobtrack.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jobtrack.backend.entity.Job;

public interface JobRepository
        extends JpaRepository<Job, Long> {

            List<Job> findByCompanyNameContainingIgnoreCase(
    String companyName
);

List<Job> findByStatusIgnoreCase(String status);
}