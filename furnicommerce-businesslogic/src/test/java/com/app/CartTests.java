package com.app;

import com.app.controller.CustomerController;
import com.app.dao.CartRepository;
import com.app.dao.ProductRepository;
import com.app.pojos.Cart;
import com.app.pojos.Product;
import com.app.service.CustomerServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

class CartTests {
    private final CartRepository carts = mock(CartRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final Product product = new Product();
    private MockMvc api;

    @BeforeEach
    void setUp() {
        CustomerServiceImpl service = new CustomerServiceImpl();
        ReflectionTestUtils.setField(service, "productRepo", products);
        ReflectionTestUtils.setField(service, "cartRepo", carts);
        CustomerController controller = new CustomerController();
        ReflectionTestUtils.setField(controller, "custService", service);
        api = MockMvcBuilders.standaloneSetup(controller).build();

        product.setId(3);
        product.setProductName("Solid oak dining table with an extension");
        product.setDescription("An extension table finished in natural oak, with a removable leaf and seating for up to eight people.");
        when(products.findForCartUpdate(3)).thenReturn(Optional.of(product));
    }

    @Test
    void addCreatesAnItemForTheRequestedCartAndKeepsTheFullCatalogText() throws Exception {
        addProduct(9999);

        ArgumentCaptor<Cart> saved = ArgumentCaptor.forClass(Cart.class);
        verify(carts).findFirstByUserIdAndProductIdOrderByIdAsc(9999, 3);
        verify(carts).save(saved.capture());
        Cart item = saved.getValue();
        assertEquals(9999, item.getUserId());
        assertEquals(3, item.getProductId());
        assertEquals(1, item.getQty());
        assertEquals(product.getProductName(), item.getProductName());
        assertEquals(product.getDescription(), item.getDescription());
    }

    @Test
    void addingAnExistingItemIncrementsQuantityAndReturnsSuccess() throws Exception {
        Cart existing = new Cart();
        existing.setQty(2);
        when(carts.findFirstByUserIdAndProductIdOrderByIdAsc(42, 3)).thenReturn(existing);

        addProduct(42);

        assertEquals(3, existing.getQty());
        verify(carts, never()).save(any());
    }

    private void addProduct(int userId) throws Exception {
        api.perform(post("/customers/cart")
                        .contentType("application/json")
                        .content("{\"userId\":" + userId + ",\"productId\":3}"))
                .andExpect(jsonPath("$.status").value("OK"))
                .andExpect(jsonPath("$.result").value("!!! Items Added to Cart !!!"));
    }
}
