package com.restroos.service;

import com.restroos.dto.table.DiningTableRequest;
import com.restroos.dto.table.DiningTableResponse;
import com.restroos.entity.DiningTable;
import com.restroos.enums.TableStatus;
import com.restroos.exception.ConflictException;
import com.restroos.exception.ResourceNotFoundException;
import com.restroos.repository.DiningTableRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class DiningTableService {

    private final DiningTableRepository tableRepository;

    @Transactional(readOnly = true)
    public List<DiningTableResponse> getAllTables() {
        return tableRepository.findAll(Sort.by("tableNumber").ascending())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DiningTableResponse getById(Long id) {
        DiningTable table = tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found"));
        return toResponse(table);
    }

    @Transactional
    public DiningTableResponse create(DiningTableRequest request) {
        String num = request.getTableNumber().trim();
        if (tableRepository.existsByTableNumber(num)) {
            throw new ConflictException("Table '" + num + "' already exists");
        }
        DiningTable table = DiningTable.builder()
                .tableNumber(num)
                .capacity(request.getCapacity())
                .status(request.getStatus() != null ? request.getStatus() : TableStatus.AVAILABLE)
                .location(request.getLocation())
                .build();
        return toResponse(tableRepository.save(table));
    }

    @Transactional
    public DiningTableResponse update(Long id, DiningTableRequest request) {
        DiningTable table = tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found"));
        String num = request.getTableNumber().trim();
        if (!table.getTableNumber().equalsIgnoreCase(num) && tableRepository.existsByTableNumber(num)) {
            throw new ConflictException("Table '" + num + "' already exists");
        }
        table.setTableNumber(num);
        table.setCapacity(request.getCapacity());
        if (request.getStatus() != null) {
            table.setStatus(request.getStatus());
        }
        table.setLocation(request.getLocation());
        return toResponse(tableRepository.save(table));
    }

    @Transactional
    public DiningTableResponse updateStatus(Long id, TableStatus status) {
        DiningTable table = tableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Dining table not found"));
        table.setStatus(status);
        return toResponse(tableRepository.save(table));
    }

    @Transactional
    public void delete(Long id) {
        if (!tableRepository.existsById(id)) {
            throw new ResourceNotFoundException("Dining table not found");
        }
        tableRepository.deleteById(id);
    }

    private DiningTableResponse toResponse(DiningTable t) {
        return DiningTableResponse.builder()
                .id(t.getId())
                .tableNumber(t.getTableNumber())
                .capacity(t.getCapacity())
                .status(t.getStatus())
                .location(t.getLocation())
                .build();
    }
}
