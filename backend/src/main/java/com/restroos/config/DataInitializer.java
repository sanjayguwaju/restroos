package com.restroos.config;

import com.restroos.entity.Coupon;
import com.restroos.entity.DiningTable;
import com.restroos.entity.MenuCategory;
import com.restroos.entity.MenuItem;
import com.restroos.entity.StaffProfile;
import com.restroos.entity.User;
import com.restroos.enums.CouponType;
import com.restroos.enums.Role;
import com.restroos.enums.StaffType;
import com.restroos.enums.TableStatus;
import com.restroos.repository.CouponRepository;
import com.restroos.repository.DiningTableRepository;
import com.restroos.repository.MenuCategoryRepository;
import com.restroos.repository.MenuItemRepository;
import com.restroos.repository.StaffProfileRepository;
import com.restroos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Seeds default ADMIN and starter menu/tables on first startup.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final StaffProfileRepository staffProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final MenuCategoryRepository categoryRepository;
    private final MenuItemRepository menuItemRepository;
    private final DiningTableRepository tableRepository;
    private final CouponRepository couponRepository;

    @Value("${app.seed.demo-data:true}")
    private boolean seedDemoData;

    @Override
    public void run(String... args) {
        if (!seedDemoData) {
            log.info("Demo data seeding disabled (app.seed.demo-data=false).");
            return;
        }
        String adminEmail = "admin@restroos.com";
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .fullName("Restroos Admin")
                    .email(adminEmail)
                    .password(passwordEncoder.encode("Admin@123"))
                    .phone("9800000000")
                    .role(Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("Default ADMIN created -> email: {}, password: {}", adminEmail, "Admin@123");
        }

        seedStaffIfMissing("Chef Ram", "chef@restroos.com", StaffType.CHEF, "EMP-CHEF-01");
        seedStaffIfMissing("Waiter Bikash", "waiter@restroos.com", StaffType.WAITER, "EMP-WAIT-01");
        seedStaffIfMissing("Cashier Mina", "cashier@restroos.com", StaffType.CASHIER, "EMP-CASH-01");

        if (!userRepository.existsByEmail("sita@example.com")) {
            userRepository.save(User.builder()
                    .fullName("Sita Sharma")
                    .email("sita@example.com")
                    .password(passwordEncoder.encode("Password123"))
                    .phone("9811111111")
                    .role(Role.CUSTOMER)
                    .active(true)
                    .build());
        }

        if (categoryRepository.count() == 0) {
            MenuCategory starters = categoryRepository.save(MenuCategory.builder()
                    .name("Starters").description("Crispy appetizers & soups").displayOrder(1).active(true).build());
            MenuCategory mains = categoryRepository.save(MenuCategory.builder()
                    .name("Main Course").description("Signature plates & curries").displayOrder(2).active(true).build());
            MenuCategory drinks = categoryRepository.save(MenuCategory.builder()
                    .name("Drinks").description("Fresh juices, coffee & mocktails").displayOrder(3).active(true).build());
            MenuCategory desserts = categoryRepository.save(MenuCategory.builder()
                    .name("Desserts").description("Sweet treats").displayOrder(4).active(true).build());

            menuItemRepository.saveAll(List.of(
                    MenuItem.builder().name("Veg Steam Momo").description("Handcrafted vegetable dumplings with spicy tomato achar")
                            .price(new BigDecimal("180.00")).vegetarian(true).prepTimeMinutes(15).available(true).category(starters).build(),
                    MenuItem.builder().name("Chicken Chilli").description("Crispy chicken tossed with bell peppers and garlic sauce")
                            .price(new BigDecimal("320.00")).vegetarian(false).prepTimeMinutes(18).available(true).category(starters).build(),
                    MenuItem.builder().name("Paneer Butter Masala").description("Cottage cheese simmered in creamy tomato gravy")
                            .price(new BigDecimal("380.00")).vegetarian(true).prepTimeMinutes(20).available(true).category(mains).build(),
                    MenuItem.builder().name("Chicken Biryani").description("Fragrant basmati rice cooked with spiced chicken & herbs")
                            .price(new BigDecimal("450.00")).vegetarian(false).prepTimeMinutes(25).available(true).category(mains).build(),
                    MenuItem.builder().name("Fresh Mint Lemonade").description("Chilled lemon cooler with crushed mint")
                            .price(new BigDecimal("120.00")).vegetarian(true).prepTimeMinutes(5).available(true).category(drinks).build(),
                    MenuItem.builder().name("Gulab Jamun").description("Warm milk-solid dumplings in cardamom syrup")
                            .price(new BigDecimal("140.00")).vegetarian(true).prepTimeMinutes(8).available(true).category(desserts).build()
            ));
            log.info("Sample menu categories and items seeded.");
        }

        if (tableRepository.count() == 0) {
            tableRepository.saveAll(List.of(
                    DiningTable.builder().tableNumber("T1").capacity(2).status(TableStatus.AVAILABLE).location("Window").build(),
                    DiningTable.builder().tableNumber("T2").capacity(4).status(TableStatus.AVAILABLE).location("Main Hall").build(),
                    DiningTable.builder().tableNumber("T3").capacity(4).status(TableStatus.AVAILABLE).location("Main Hall").build(),
                    DiningTable.builder().tableNumber("T4").capacity(6).status(TableStatus.AVAILABLE).location("Garden Patio").build(),
                    DiningTable.builder().tableNumber("T5").capacity(8).status(TableStatus.AVAILABLE).location("VIP Lounge").build()
            ));
            log.info("Sample dining tables seeded.");
        }

        if (couponRepository.count() == 0) {
            couponRepository.save(Coupon.builder()
                    .code("WELCOME10")
                    .description("10% off on orders of Rs. 200 or more")
                    .discountType(CouponType.PERCENTAGE)
                    .discountValue(new BigDecimal("10.00"))
                    .minOrderAmount(new BigDecimal("200.00"))
                    .expiryDate(java.time.LocalDate.now().plusMonths(6))
                    .active(true)
                    .build());
            log.info("Sample coupon WELCOME10 seeded.");
        }
    }

    private void seedStaffIfMissing(String name, String email, StaffType staffType, String empCode) {
        if (userRepository.existsByEmail(email)) return;
        User user = userRepository.save(User.builder()
                .fullName(name)
                .email(email)
                .password(passwordEncoder.encode("Password123"))
                .phone("9800000001")
                .role(Role.STAFF)
                .active(true)
                .build());
        staffProfileRepository.save(StaffProfile.builder()
                .user(user)
                .staffType(staffType)
                .employeeCode(empCode)
                .hireDate(java.time.LocalDate.now())
                .build());
    }
}
