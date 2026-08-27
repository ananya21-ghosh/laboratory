package com.example.agecalculator.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public class RecordRequestDto {

    @NotBlank(message = "Full Name is required and cannot be empty")
    @Size(min = 2, max = 100, message = "Full Name must be between 2 and 100 characters")
    private String name;

    @NotNull(message = "Date of Birth is required")
    @PastOrPresent(message = "Date of Birth cannot be in the future")
    private LocalDate dob;

    public RecordRequestDto() {
    }

    public RecordRequestDto(String name, LocalDate dob) {
        this.name = name;
        this.dob = dob;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public LocalDate getDob() {
        return dob;
    }

    public void setDob(LocalDate dob) {
        this.dob = dob;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private String name;
        private LocalDate dob;

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder dob(LocalDate dob) {
            this.dob = dob;
            return this;
        }

        public RecordRequestDto build() {
            return new RecordRequestDto(name, dob);
        }
    }
}
