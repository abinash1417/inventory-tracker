package com.warehouse.inventory_api.exception;

/** Request clashes with current data, e.g. duplicate SKU (HTTP 409). */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) { super(message); }
}