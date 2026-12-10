package com.kaladarshan.exception;

/**
 * Thrown for invalid client requests or business rule violations (HTTP 400).
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
