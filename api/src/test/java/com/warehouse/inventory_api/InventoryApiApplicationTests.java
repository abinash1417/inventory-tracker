package com.warehouse.inventory_api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/** Smoke test: the whole application starts with the local profile. */
@SpringBootTest
@ActiveProfiles("local") // reads application-local.properties (database login)
class InventoryApiApplicationTests {

    // Passes if Spring starts without an error (database connects, beans are created)
    @Test
    void contextLoads() {
    }
}