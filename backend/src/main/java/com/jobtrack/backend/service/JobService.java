package com.jobtrack.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.jobtrack.backend.entity.Job;
import com.jobtrack.backend.exception.ResourceNotFoundException;
import com.jobtrack.backend.repository.JobRepository;

@Service
public class JobService {

    private final JobRepository jobRepository;

    public JobService(JobRepository jobRepository) {
        this.jobRepository = jobRepository;
    }

    // Add new job
    public Job addJob(Job job) {
        return jobRepository.save(job);
    }

    // Get all jobs
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    // Get job by ID
    public Job getJobById(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException("Job not found with ID: " + id)
                );
    }

    // Update job
    public Job updateJob(Long id, Job updatedJob) {

        Job existingJob = getJobById(id);

        existingJob.setCompanyName(updatedJob.getCompanyName());
        existingJob.setJobRole(updatedJob.getJobRole());
        existingJob.setLocation(updatedJob.getLocation());
        existingJob.setAppliedDate(updatedJob.getAppliedDate());
        existingJob.setStatus(updatedJob.getStatus());
        existingJob.setJobType(updatedJob.getJobType());

        return jobRepository.save(existingJob);
    }

    // Delete job
    public void deleteJob(Long id) {

        Job existingJob = getJobById(id);

        jobRepository.delete(existingJob);
    }

    public List<Job> searchByCompany(String companyName) {

    return jobRepository
            .findByCompanyNameContainingIgnoreCase(companyName);
}

public List<Job> getJobsByStatus(String status) {

    return jobRepository.findByStatusIgnoreCase(status);
}
}