package com.jobportal.backend.controllers;

import com.jobportal.backend.models.Job;
import com.jobportal.backend.models.Role;
import com.jobportal.backend.models.User;
import com.jobportal.backend.repositories.JobRepository;
import com.jobportal.backend.repositories.UserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    public List<Job> getAllJobs(@RequestParam(required = false) String search) {
        if (search != null && !search.isEmpty()) {
            return jobRepository.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(search, search);
        }
        return jobRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Job> getJobById(@PathVariable Long id) {
        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(job);
    }

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<Job> createJob(@Valid @RequestBody Job jobRequest, Authentication authentication) {
        User employer = userRepository.findByEmail(authentication.getName()).orElseThrow();
        jobRequest.setEmployer(employer);
        Job savedJob = jobRepository.save(jobRequest);
        return new ResponseEntity<>(savedJob, HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<?> deleteJob(@PathVariable Long id, Authentication authentication) {
        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) return ResponseEntity.notFound().build();

        User employer = userRepository.findByEmail(authentication.getName()).orElseThrow();
        if (!job.getEmployer().getId().equals(employer.getId())) {
            return new ResponseEntity<>("Unauthorized to delete this job", HttpStatus.FORBIDDEN);
        }

        jobRepository.delete(job);
        return ResponseEntity.ok("Job deleted successfully");
    }

    @GetMapping("/employer")
    @PreAuthorize("hasRole('EMPLOYER')")
    public List<Job> getJobsByEmployer(Authentication authentication) {
        User employer = userRepository.findByEmail(authentication.getName()).orElseThrow();
        return jobRepository.findByEmployer(employer);
    }
}
