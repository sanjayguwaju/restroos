package com.restroos.controller;

import com.restroos.dto.table.DiningTableRequest;
import com.restroos.dto.table.DiningTableResponse;
import com.restroos.enums.TableStatus;
import com.restroos.service.DiningTableService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/tables")
@RequiredArgsConstructor
public class AdminTableController {

    private final DiningTableService tableService;

    @GetMapping
    public ResponseEntity<List<DiningTableResponse>> getAll() {
        return ResponseEntity.ok(tableService.getAllTables());
    }

    @PostMapping
    public ResponseEntity<DiningTableResponse> create(@Valid @RequestBody DiningTableRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(tableService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DiningTableResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody DiningTableRequest request
    ) {
        return ResponseEntity.ok(tableService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<DiningTableResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam TableStatus status
    ) {
        return ResponseEntity.ok(tableService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tableService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
