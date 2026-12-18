package com.warehouse.inventory_api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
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

/** Checks the category CRUD rules by calling the real controller. Needs MySQL seeded. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional          // every test is rolled back, so the database stays unchanged
class CategoryApiTests {

    @Autowired
    private MockMvc mockMvc;

    private String json(String name) {
        return "{\"name\":\"" + name + "\"}";
    }

    // 200: the list carries each category's product count (a new category with one product -> 1)
    @Test
    void listCategories_includesProductCount() throws Exception {
        String created = mockMvc.perform(post("/categories").contentType(MediaType.APPLICATION_JSON).content(json("Counted")))
                .andReturn().getResponse().getContentAsString();
        String id = created.replaceAll(".*\"id\":(\\d+).*", "$1");
        mockMvc.perform(post("/products").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Counted item\",\"sku\":\"CNT-001\",\"categoryId\":" + id + ",\"reorderLevel\":0}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name == 'Counted')].productCount").value(1));
    }

    // 201: a new name is saved and starts with 0 products
    @Test
    void createCategory_returns201() throws Exception {
        mockMvc.perform(post("/categories").contentType(MediaType.APPLICATION_JSON).content(json("Plumbing")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Plumbing"))
                .andExpect(jsonPath("$.productCount").value(0));
    }

    // 409: names are unique, ignoring case
    @Test
    void createDuplicateCategory_returns409() throws Exception {
        mockMvc.perform(post("/categories").contentType(MediaType.APPLICATION_JSON).content(json("tools")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Category name already exists"));
    }

    // 400: a blank name fails @NotBlank
    @Test
    void createBlankCategory_returns400() throws Exception {
        mockMvc.perform(post("/categories").contentType(MediaType.APPLICATION_JSON).content(json(" ")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("name is required"));
    }

    // 200: rename works, and keeping the same name is not a conflict with itself
    @Test
    void renameCategory_returns200() throws Exception {
        mockMvc.perform(put("/categories/1").contentType(MediaType.APPLICATION_JSON).content(json("Hand Tools")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Hand Tools"));

        mockMvc.perform(put("/categories/1").contentType(MediaType.APPLICATION_JSON).content(json("Hand Tools")))
                .andExpect(status().isOk());
    }

    // 409: a category that still has products cannot be deleted
    @Test
    void deleteCategoryWithProducts_returns409() throws Exception {
        mockMvc.perform(delete("/categories/1"))
                .andExpect(status().isConflict());
    }

    // 204: an empty category can be deleted
    @Test
    void deleteEmptyCategory_returns204() throws Exception {
        String created = mockMvc.perform(post("/categories").contentType(MediaType.APPLICATION_JSON).content(json("Temp")))
                .andReturn().getResponse().getContentAsString();
        String id = created.replaceAll(".*\"id\":(\\d+).*", "$1");

        mockMvc.perform(delete("/categories/" + id))
                .andExpect(status().isNoContent());
    }

    // 404: unknown id
    @Test
    void deleteUnknownCategory_returns404() throws Exception {
        mockMvc.perform(delete("/categories/9999"))
                .andExpect(status().isNotFound());
    }
}
