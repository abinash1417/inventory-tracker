package com.warehouse.inventory_api.exception;

/** Id does not exist (HTTP 404). */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) { super(message); }
}