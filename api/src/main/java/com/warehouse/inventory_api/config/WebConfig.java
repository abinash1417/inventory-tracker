package com.warehouse.inventory_api.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Allows the Vite dev server (and only it) to call this API. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private static final Logger log = LoggerFactory.getLogger(WebConfig.class);

    // The only origin allowed to call the API (the React dev server)
    private static final String ALLOWED_ORIGIN = "http://localhost:5173";

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        try {
            registry.addMapping("/**")                    // apply to every endpoint
                    .allowedOrigins(ALLOWED_ORIGIN)       // any other website is blocked by the browser
                    .allowedMethods("GET", "POST");       // the API only uses these two methods

            log.info("CORS enabled for {}", ALLOWED_ORIGIN);
        } catch (RuntimeException e) {
            // Setup failed: log the stack trace, then rethrow so the app does not start half-configured
            log.error("CORS setup failed", e);
            throw e;
        }
    }
}