package com.example.agecalculator.service;

import com.example.agecalculator.dto.RecordRequestDto;
import com.example.agecalculator.dto.RecordResponseDto;
import com.example.agecalculator.exception.RecordNotFoundException;
import com.example.agecalculator.model.UserRecord;
import com.example.agecalculator.repository.UserRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AgeCalculatorService {

    private final UserRecordRepository userRecordRepository;

    @Autowired
    public AgeCalculatorService(UserRecordRepository userRecordRepository) {
        this.userRecordRepository = userRecordRepository;
    }

    /**
     * Calculates precise age string using java.time.Period
     */
    public String calculateAgeString(LocalDate dob) {
        if (dob == null) {
            throw new IllegalArgumentException("Date of birth cannot be null");
        }
        LocalDate today = LocalDate.now();
        if (dob.isAfter(today)) {
            throw new IllegalArgumentException("Date of birth cannot be in the future");
        }

        Period period = Period.between(dob, today);
        return String.format("%d Years, %d Months, %d Days", 
                period.getYears(), period.getMonths(), period.getDays());
    }

    @Transactional
    public RecordResponseDto createRecord(RecordRequestDto dto) {
        String trimmedName = dto.getName() != null ? dto.getName().trim() : "";
        if (trimmedName.length() < 2) {
            throw new IllegalArgumentException("Full Name must contain at least 2 non-whitespace characters");
        }

        String calculatedAge = calculateAgeString(dto.getDob());

        UserRecord record = UserRecord.builder()
                .name(trimmedName)
                .dob(dto.getDob())
                .calculatedAge(calculatedAge)
                .build();

        UserRecord saved = userRecordRepository.save(record);
        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public List<RecordResponseDto> getAllRecords() {
        return userRecordRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteRecord(Long id) {
        if (!userRecordRepository.existsById(id)) {
            throw new RecordNotFoundException(id);
        }
        userRecordRepository.deleteById(id);
    }

    private RecordResponseDto mapToDto(UserRecord record) {
        return RecordResponseDto.builder()
                .id(record.getId())
                .name(record.getName())
                .dob(record.getDob())
                .calculatedAge(record.getCalculatedAge())
                .createdAt(record.getCreatedAt())
                .build();
    }
}
