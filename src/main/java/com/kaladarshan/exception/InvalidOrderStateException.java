package com.kaladarshan.exception;

/**
 * Thrown when an order status transition or cancellation is not permitted (HTTP 409).
 */
public class InvalidOrderStateException extends RuntimeException {

    public InvalidOrderStateException(String message) {
        super(message);
    }
}
