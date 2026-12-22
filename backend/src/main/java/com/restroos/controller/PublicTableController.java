package com.restroos.controller;

import com.restroos.dto.table.DiningTableResponse;
import com.restroos.service.DiningTableService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Public table lookup for QR Menu (/menu?table=<id>) and reservation table selection.
 */
@RestController
@RequestMapping("/api/public/tables")
@RequiredArgsConstructor
public class PublicTableController {

    private final DiningTableService tableService;

    @GetMapping
    public ResponseEntity<List<DiningTableResponse>> listTables() {
        return ResponseEntity.ok(tableService.getAllTables());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DiningTableResponse> getTable(@PathVariable Long id) {
        return ResponseEntity.ok(tableService.getById(id));
    }
}
