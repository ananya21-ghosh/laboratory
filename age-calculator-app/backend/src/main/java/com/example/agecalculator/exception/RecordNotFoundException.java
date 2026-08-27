package com.example.agecalculator.exception;

public class RecordNotFoundException extends RuntimeException {

    public RecordNotFoundException(Long id) {
        super("Record not found with ID: " + id);
    }

    public RecordNotFoundException(String message) {
        super(message);
    }
}
