package com.warehouse.inventory_api.exception;

import com.warehouse.inventory_api.dto.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Catches every exception thrown by the controllers and services, and returns one JSON error body. */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // The id does not exist -> 404
    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ErrorResponse> notFound(NotFoundException ex) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    // Valid request, but it clashes with current data (duplicate SKU, stock below zero) -> 409
    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<ErrorResponse> conflict(ConflictException ex) {
        return build(HttpStatus.CONFLICT, ex.getMessage());
    }

    // The input itself is wrong (bad type, bad quantity) -> 400
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<ErrorResponse> badRequest(BadRequestException ex) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // A field failed Bean Validation (@NotBlank, @NotNull, @Min) -> 400
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> invalidField(MethodArgumentNotValidException ex) {
        // Show the message of the first failed field, e.g. "name is required"
        return build(HttpStatus.BAD_REQUEST, ex.getBindingResult().getFieldErrors().get(0).getDefaultMessage());
    }

    // The JSON body is broken or has a wrong type -> 400
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> badJson(HttpMessageNotReadableException ex) {
        return build(HttpStatus.BAD_REQUEST, "Invalid request body");
    }

    // Anything unexpected (e.g. a database failure) -> 500
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> unexpected(Exception ex) {
        // Full stack trace goes to the log only; the client gets a safe message
        log.error("Unexpected error", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ErrorResponse(500, "Internal server error"));
    }

    // One place that logs the rejection and builds the JSON body
    private ResponseEntity<ErrorResponse> build(HttpStatus status, String message) {
        try {
            log.warn("{} - {}", status.value(), message);
            return ResponseEntity.status(status).body(new ErrorResponse(status.value(), message));
        } catch (RuntimeException e) {
            // Building the error body itself failed: log it and still answer with a safe 500
            log.error("Could not build the error response", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse(500, "Internal server error"));
        }
    }
}