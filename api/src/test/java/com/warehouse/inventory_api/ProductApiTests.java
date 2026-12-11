package com.warehouse.inventory_api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** Checks the API rules (400, 404, 409, 201) by calling the real controllers. Needs MySQL seeded. */
@SpringBootTest
@AutoConfigureMockMvc   // gives us MockMvc to send fake HTTP requests
@ActiveProfiles("local")
@Transactional          // every test is rolled back, so the database stays unchanged
class ProductApiTests {

    @Autowired
    private MockMvc mockMvc;

    // 404: the product id does not exist, and the JSON has our message
    @Test
    void getUnknownProduct_returns404() throws Exception {
        mockMvc.perform(get("/products/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Product not found"));
    }

    // 400: the name is missing, so @NotBlank fails
    @Test
    void createProductWithoutName_returns400() throws Exception {
        String body = "{\"sku\":\"TST-1\",\"categoryId\":1,\"reorderLevel\":5}";

        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("name is required"));
    }

    // 409: HAM-001 already exists in the seed data
    @Test
    void createProductWithDuplicateSku_returns409() throws Exception {
        String body = "{\"name\":\"Another Hammer\",\"sku\":\"HAM-001\",\"categoryId\":1,\"reorderLevel\":5}";

        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("SKU already exists"));
    }

    // 409: OUT 1000 would take the stock below zero
    @Test
    void movementBelowZero_returns409() throws Exception {
        String body = "{\"type\":\"OUT\",\"quantity\":1000}";

        mockMvc.perform(post("/products/1/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Stock would go below zero"));
    }

    // 404: a movement for a product that does not exist
    @Test
    void movementForUnknownProduct_returns404() throws Exception {
        String body = "{\"type\":\"IN\",\"quantity\":10}";

        mockMvc.perform(post("/products/9999/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isNotFound());
    }

    // 400: the type is not IN, OUT or ADJUST (thrown as BadRequestException in the service)
    @Test
    void movementWithInvalidType_returns400() throws Exception {
        String body = "{\"type\":\"XYZ\",\"quantity\":5}";

        mockMvc.perform(post("/products/1/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("type must be IN, OUT or ADJUST"));
    }

    // 201: a normal IN movement is saved
    @Test
    void validMovement_returns201() throws Exception {
        String body = "{\"type\":\"IN\",\"quantity\":10}";

        mockMvc.perform(post("/products/1/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());
    }
}