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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional
class ProductApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void getUnknownProduct_returns404() throws Exception {
        mockMvc.perform(get("/products/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Product not found"));
    }

    @Test
    void createProductWithoutName_returns400() throws Exception {
        String body = "{\"sku\":\"TST-1\",\"categoryId\":1,\"reorderLevel\":5}";

        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createProductWithDuplicateSku_returns409() throws Exception {
        String body = "{\"name\":\"Another Hammer\",\"sku\":\"HAM-001\",\"categoryId\":1,\"reorderLevel\":5}";

        mockMvc.perform(post("/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void movementBelowZero_returns409() throws Exception {
        String body = "{\"type\":\"OUT\",\"quantity\":1000}";

        mockMvc.perform(post("/products/1/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict());
    }

    @Test
    void movementForUnknownProduct_returns404() throws Exception {
        String body = "{\"type\":\"IN\",\"quantity\":10}";

        mockMvc.perform(post("/products/9999/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isNotFound());
    }

    @Test
    void validMovement_returns201() throws Exception {
        String body = "{\"type\":\"IN\",\"quantity\":10}";

        mockMvc.perform(post("/products/1/movements")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());
    }
}