package com.example.agecalculator.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class RecordResponseDto {

    private Long id;
    private String name;
    private LocalDate dob;
    private String calculatedAge;
    private LocalDateTime createdAt;

    public RecordResponseDto() {
    }

    public RecordResponseDto(Long id, String name, LocalDate dob, String calculatedAge, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.dob = dob;
        this.calculatedAge = calculatedAge;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getCalculatedAge() {
        return calculatedAge;
    }

    public void setCalculatedAge(String calculatedAge) {
        this.calculatedAge = calculatedAge;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String name;
        private LocalDate dob;
        private String calculatedAge;
        private LocalDateTime createdAt;

        public Builder id(Long id) {
            this.id = id;
            return this;
        }

        public Builder name(String name) {
            this.name = name;
            return this;
        }

        public Builder dob(LocalDate dob) {
            this.dob = dob;
            return this;
        }

        public Builder calculatedAge(String calculatedAge) {
            this.calculatedAge = calculatedAge;
            return this;
        }

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public RecordResponseDto build() {
            return new RecordResponseDto(id, name, dob, calculatedAge, createdAt);
        }
    }
}
