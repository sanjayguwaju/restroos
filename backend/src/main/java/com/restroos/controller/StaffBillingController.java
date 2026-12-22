package com.restroos.controller;

import com.restroos.dto.billing.BillResponse;
import com.restroos.dto.billing.GenerateBillRequest;
import com.restroos.dto.billing.PayBillRequest;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.security.CustomUserDetails;
import com.restroos.service.BillingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff/bills")
@RequiredArgsConstructor
public class StaffBillingController {

    private final BillingService billingService;

    @GetMapping
    public ResponseEntity<List<BillResponse>> listBills(
            @RequestParam(defaultValue = "false") boolean unpaidOnly
    ) {
        return ResponseEntity.ok(billingService.listBills(unpaidOnly));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BillResponse> getBill(@PathVariable Long id) {
        return ResponseEntity.ok(billingService.getBillById(id));
    }

    @PostMapping("/generate")
    public ResponseEntity<BillResponse> generateBill(
            Authentication auth,
            @Valid @RequestBody GenerateBillRequest request
    ) {
        requireCashierOrAdmin(auth);
        return ResponseEntity.status(HttpStatus.CREATED).body(billingService.generateBill(request));
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<BillResponse> payBill(
            @PathVariable Long id,
            Authentication auth,
            @Valid @RequestBody PayBillRequest request
    ) {
        requireCashierOrAdmin(auth);
        return ResponseEntity.ok(billingService.payBill(id, request));
    }

    private void requireCashierOrAdmin(Authentication auth) {
        if (auth.getPrincipal() instanceof CustomUserDetails user && user.getRole() == Role.STAFF) {
            if (user.getStaffType() != StaffType.CASHIER) {
                throw new AccessDeniedException("Only CASHIER or ADMIN can manage bills and payments");
            }
        }
    }
}
