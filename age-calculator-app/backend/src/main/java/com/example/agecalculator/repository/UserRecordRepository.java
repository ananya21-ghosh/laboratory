package com.example.agecalculator.repository;

import com.example.agecalculator.model.UserRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserRecordRepository extends JpaRepository<UserRecord, Long> {

    List<UserRecord> findAllByOrderByCreatedAtDesc();
}
