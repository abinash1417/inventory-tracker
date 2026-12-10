package com.warehouse.inventory_api.exception;

/** Input is invalid (HTTP 400). */
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}