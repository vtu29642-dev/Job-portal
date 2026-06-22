package com.jobportal.backend.repositories;

import com.jobportal.backend.models.Application;
import com.jobportal.backend.models.Job;
import com.jobportal.backend.models.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByApplicant(User applicant);
    List<Application> findByJob(Job job);
    List<Application> findByJobId(Long jobId);
    boolean existsByApplicantAndJob(User applicant, Job job);
}
