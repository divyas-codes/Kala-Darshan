package com.kaladarshan.exception;

/**
 * Thrown when an order requests more units than currently available in stock (HTTP 409).
 */
public class InsufficientStockException extends RuntimeException {

    public InsufficientStockException(String message) {
        super(message);
    }
}
