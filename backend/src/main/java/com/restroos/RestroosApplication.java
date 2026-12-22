package com.restroos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the Restroos Spring Boot application.
 * Similar to `app.listen(8080)` in Express.js.
 */
@SpringBootApplication
public class RestroosApplication {

    public static void main(String[] args) {
        SpringApplication.run(RestroosApplication.class, args);
    }
}
