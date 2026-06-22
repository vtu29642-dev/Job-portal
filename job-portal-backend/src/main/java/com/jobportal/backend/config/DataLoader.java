package com.jobportal.backend.config;

import com.jobportal.backend.models.Job;
import com.jobportal.backend.models.Role;
import com.jobportal.backend.models.User;
import com.jobportal.backend.repositories.JobRepository;
import com.jobportal.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Only load data if the database is empty
        if (userRepository.count() == 0) {
            
            // Create a test employer
            User employer = new User();
            employer.setName("Tech Corp HR");
            employer.setEmail("hr@techcorp.com");
            employer.setPassword(passwordEncoder.encode("password123"));
            employer.setRole(Role.EMPLOYER);
            employer.setCompanyName("Tech Corp Innovations");
            
            userRepository.save(employer);

            // Create another employer
            User employer2 = new User();
            employer2.setName("Startup Inc HR");
            employer2.setEmail("careers@startupinc.com");
            employer2.setPassword(passwordEncoder.encode("password123"));
            employer2.setRole(Role.EMPLOYER);
            employer2.setCompanyName("Startup Inc");
            
            userRepository.save(employer2);

            // Create a test student
            User student = new User();
            student.setName("Jane Student");
            student.setEmail("jane@example.com");
            student.setPassword(passwordEncoder.encode("password123"));
            student.setRole(Role.STUDENT);
            
            userRepository.save(student);

            // Seed Jobs for Tech Corp
            Job job1 = new Job(
                "Senior Frontend Developer",
                "We are looking for an experienced Frontend Developer with strong React skills. You will be responsible for building responsive and beautiful user interfaces.",
                "React, JavaScript, CSS, HTML",
                120000.0,
                employer
            );

            Job job2 = new Job(
                "Backend Java Engineer",
                "Join our core team to build scalable microservices using Spring Boot and Java 17. Database experience with MySQL and H2 is a huge plus.",
                "Java, Spring Boot, MySQL, REST APIs",
                115000.0,
                employer
            );

            // Seed Jobs for Startup Inc
            Job job3 = new Job(
                "Full Stack Developer (Entry Level)",
                "Great opportunity for recent graduates! Work across the stack with React and Spring Boot. Mentorship provided.",
                "React, Java, Spring Boot",
                85000.0,
                employer2
            );
            
            Job job4 = new Job(
                "UI/UX Designer",
                "Looking for a creative designer to revamp our web applications. Must be proficient in Figma and have an eye for modern aesthetics.",
                "Figma, CSS, UI/UX Design",
                95000.0,
                employer2
            );

            jobRepository.save(job1);
            jobRepository.save(job2);
            jobRepository.save(job3);
            jobRepository.save(job4);

            System.out.println("✅ Database seeded with 2 employers, 1 student, and 4 jobs!");
        }
    }
}
