package com.restroos.repository;

import com.restroos.entity.StaffProfile;
import com.restroos.enums.StaffType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StaffProfileRepository extends JpaRepository<StaffProfile, Long> {
    Optional<StaffProfile> findByUserId(Long userId);
    List<StaffProfile> findByStaffType(StaffType staffType);
    boolean existsByEmployeeCode(String employeeCode);
}
