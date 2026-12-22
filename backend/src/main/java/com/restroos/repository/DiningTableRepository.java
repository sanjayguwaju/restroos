package com.restroos.repository;

import com.restroos.entity.DiningTable;
import com.restroos.enums.TableStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DiningTableRepository extends JpaRepository<DiningTable, Long> {
    List<DiningTable> findByStatus(TableStatus status);
    boolean existsByTableNumber(String tableNumber);
    List<DiningTable> findByCapacityGreaterThanEqual(int capacity);
}
