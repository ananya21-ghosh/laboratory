package com.example.agecalculator.controller;

import com.example.agecalculator.dto.RecordRequestDto;
import com.example.agecalculator.dto.RecordResponseDto;
import com.example.agecalculator.service.AgeCalculatorService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/records")
@CrossOrigin(origins = "*")
public class UserRecordController {

    private final AgeCalculatorService ageCalculatorService;

    @Autowired
    public UserRecordController(AgeCalculatorService ageCalculatorService) {
        this.ageCalculatorService = ageCalculatorService;
    }

    @PostMapping
    public ResponseEntity<RecordResponseDto> createRecord(@Valid @RequestBody RecordRequestDto requestDto) {
        RecordResponseDto response = ageCalculatorService.createRecord(requestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<RecordResponseDto>> getAllRecords() {
        List<RecordResponseDto> records = ageCalculatorService.getAllRecords();
        return ResponseEntity.ok(records);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecord(@PathVariable Long id) {
        ageCalculatorService.deleteRecord(id);
        return ResponseEntity.noContent().build();
    }
}
