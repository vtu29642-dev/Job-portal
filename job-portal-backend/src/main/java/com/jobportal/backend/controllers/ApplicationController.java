package com.jobportal.backend.controllers;

import com.jobportal.backend.models.Application;
import com.jobportal.backend.models.ApplicationStatus;
import com.jobportal.backend.models.Job;
import com.jobportal.backend.models.User;
import com.jobportal.backend.repositories.ApplicationRepository;
import com.jobportal.backend.repositories.JobRepository;
import com.jobportal.backend.repositories.UserRepository;
import com.jobportal.backend.services.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/{jobId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<?> applyForJob(
            @PathVariable Long jobId,
            @RequestParam("resume") MultipartFile resume,
            Authentication authentication) {

        User student = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Job job = jobRepository.findById(jobId).orElse(null);

        if (job == null) return ResponseEntity.notFound().build();

        if (applicationRepository.existsByApplicantAndJob(student, job)) {
            return new ResponseEntity<>("You have already applied for this job", HttpStatus.BAD_REQUEST);
        }

        String fileName = fileStorageService.storeFile(resume);

        Application application = new Application(job, student, fileName);
        applicationRepository.save(application);

        return ResponseEntity.ok("Application submitted successfully");
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<List<Map<String, Object>>> getMyApplications(Authentication authentication) {
        User student = userRepository.findByEmail(authentication.getName()).orElseThrow();
        List<Application> applications = applicationRepository.findByApplicant(student);
        
        List<Map<String, Object>> response = applications.stream().map(app -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", app.getId());
            map.put("jobId", app.getJob().getId());
            map.put("jobTitle", app.getJob().getTitle());
            map.put("companyName", app.getJob().getEmployer().getCompanyName());
            map.put("status", app.getStatus());
            map.put("appliedAt", app.getAppliedAt());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/job/{jobId}")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<?> getApplicationsForJob(@PathVariable Long jobId, Authentication authentication) {
        User employer = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Job job = jobRepository.findById(jobId).orElse(null);

        if (job == null) return ResponseEntity.notFound().build();

        if (!job.getEmployer().getId().equals(employer.getId())) {
            return new ResponseEntity<>("Unauthorized access", HttpStatus.FORBIDDEN);
        }

        List<Application> applications = applicationRepository.findByJob(job);
        
        List<Map<String, Object>> response = applications.stream().map(app -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", app.getId());
            map.put("applicantName", app.getApplicant().getName());
            map.put("applicantEmail", app.getApplicant().getEmail());
            map.put("resumePath", app.getResumePath());
            map.put("status", app.getStatus());
            map.put("appliedAt", app.getAppliedAt());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{applicationId}/status")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<?> updateApplicationStatus(
            @PathVariable Long applicationId,
            @RequestParam String status,
            Authentication authentication) {

        User employer = userRepository.findByEmail(authentication.getName()).orElseThrow();
        Application application = applicationRepository.findById(applicationId).orElse(null);

        if (application == null) return ResponseEntity.notFound().build();

        if (!application.getJob().getEmployer().getId().equals(employer.getId())) {
            return new ResponseEntity<>("Unauthorized access", HttpStatus.FORBIDDEN);
        }

        try {
            ApplicationStatus newStatus = ApplicationStatus.valueOf(status.toUpperCase());
            application.setStatus(newStatus);
            applicationRepository.save(application);
            return ResponseEntity.ok("Status updated successfully");
        } catch (IllegalArgumentException e) {
            return new ResponseEntity<>("Invalid status", HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping("/download/{fileName:.+}")
    public ResponseEntity<Resource> downloadResume(@PathVariable String fileName) {
        Resource resource = fileStorageService.loadFileAsResource(fileName);
        
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
