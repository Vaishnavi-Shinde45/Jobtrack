package com.jobtrack.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.jobtrack.backend.entity.Job;
import com.jobtrack.backend.service.JobService;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    // POST - Add new job
    @PostMapping
    public ResponseEntity<Job> addJob(
            @Valid @RequestBody Job job) {

        Job savedJob = jobService.addJob(job);

        return new ResponseEntity<>(
                savedJob, HttpStatus.CREATED
        );
    }

    // GET - Get all jobs
    @GetMapping
    public ResponseEntity<List<Job>> getAllJobs() {

        return ResponseEntity.ok(
                jobService.getAllJobs()
        );
    }

    // GET - Get job by ID
    @GetMapping("/{id}")
    public ResponseEntity<Job> getJobById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                jobService.getJobById(id)
        );
    }

    // PUT - Update job
    @PutMapping("/{id}")
    public ResponseEntity<Job> updateJob(
            @PathVariable Long id,
            @Valid @RequestBody Job job) {

        return ResponseEntity.ok(
                jobService.updateJob(id, job)
        );
    }

    // DELETE - Delete job
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(
            @PathVariable Long id) {

        jobService.deleteJob(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<Job>> searchJobs(
        @RequestParam("companyName") String companyName) {

        return ResponseEntity.ok(
            jobService.searchByCompany(companyName)
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Job>> getJobsByStatus(
        @PathVariable String status) {

        return ResponseEntity.ok(
            jobService.getJobsByStatus(status)
        );
    }

}
