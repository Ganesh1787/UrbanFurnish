package com.app;

import com.app.controller.UserController;
import com.app.controller.CustomerController;
import com.app.dao.UserRepository;
import com.app.dto.LoginRequest;
import com.app.dto.SignupRequest;
import com.app.pojos.Role;
import com.app.pojos.User;
import com.app.service.UserServiceImpl;
import com.app.service.CustomerServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.hibernate.collection.internal.PersistentBag;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ApplicationTests {
    private final UserServiceImpl accounts = mock(UserServiceImpl.class);
    private final User user = new User("Store", "Customer", "customer@example.org",
            "legacy-password", Role.CUSTOMER, "1234567890");

    private MockMvc api() {
        return api(accounts);
    }

    private MockMvc api(UserServiceImpl userService) {
        user.setId(42);
        UserController controller = new UserController();
        CustomerController customerController = new CustomerController();
        ReflectionTestUtils.setField(controller, "userService", userService);
        ReflectionTestUtils.setField(customerController, "userService", userService);
        ReflectionTestUtils.setField(customerController, "custService", mock(CustomerServiceImpl.class));
        return MockMvcBuilders.standaloneSetup(controller, customerController)
                .addPlaceholderValue("URBANFURNISH_WEB_ORIGIN", "http://localhost:3000")
                .build();
    }

    @Test
    void staffListsDoNotSerializeDetachedOrders() throws Exception {
        UserRepository repository = mock(UserRepository.class);
        UserServiceImpl service = new UserServiceImpl();
        ReflectionTestUtils.setField(service, "userRepo", repository);
        PersistentBag orders = new PersistentBag();
        user.setOrders(orders);
        when(repository.findByRole(any(Role.class))).thenReturn(Collections.singletonList(user));
        User admin = new User("Store", "Admin", "admin@example.org", "", Role.ADMIN, null);
        admin.setId(51);
        when(repository.findById(51)).thenReturn(Optional.of(admin));
        MockMvc api = api(service);

        for (String route : new String[] {"/customers/supplierlist", "/customers/deliveryboylist"}) {
            api.perform(get(route).sessionAttr("authenticatedUserId", 51))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.result[0].firstName").value("Store"))
                    .andExpect(jsonPath("$.result[0].orders").doesNotExist());
        }
        assertFalse(orders.wasInitialized());
    }

    @Test
    void adminOrdersAndStaffDataRequireAnActiveAdminSession() throws Exception {
        MockMvc api = api();
        User admin = new User("Store", "Admin", "admin@example.org", "", Role.ADMIN, null);
        admin.setId(51);
        when(accounts.authenticateUser(any(LoginRequest.class))).thenReturn(admin);
        when(accounts.findSessionUser(51)).thenReturn(admin);
        when(accounts.findSessionUser(42)).thenReturn(user);

        MockHttpSession adminSession = (MockHttpSession) api.perform(post("/customers/login")
                        .contentType("application/json")
                        .content("{\"email\":\"admin@example.org\",\"password\":\"fixture-password\"}"))
                .andExpect(status().isOk()).andReturn().getRequest().getSession(false);

        for (String route : new String[] {"/customers/orderslist", "/customers/supplierlist", "/customers/deliveryboylist"}) {
            api.perform(get(route).session(adminSession)).andExpect(status().isOk());
            api.perform(get(route).sessionAttr("authenticatedUserId", 42)).andExpect(status().isForbidden());
            api.perform(get(route)).andExpect(status().isUnauthorized());
        }
        api.perform(delete("/customers/session").session(adminSession)).andExpect(status().isNoContent());
        assertTrue(adminSession.isInvalid());
        api.perform(post("/customers/getcount")).andExpect(status().isUnauthorized());
        api.perform(delete("/customers/51")).andExpect(status().isUnauthorized());
        api.perform(get("/customers/orderdetailslist/1")).andExpect(status().isUnauthorized());
        verify(accounts, never()).deleteSupplierAccount(anyInt());
    }

    @Test
    void editProfileReturnsUpdatedFieldsWithoutSerializingDetachedOrders() throws Exception {
        UserRepository repository = mock(UserRepository.class);
        UserServiceImpl service = new UserServiceImpl();
        ReflectionTestUtils.setField(service, "userRepo", repository);
        PersistentBag orders = new PersistentBag();
        user.setOrders(orders);
        when(repository.findById(42)).thenReturn(Optional.of(user));
        MockMvc api = api(service);

        api.perform(put("/customers/edit-profile/42").contentType("application/json")
                        .content("{\"firstName\":\"Updated\",\"lastName\":\"Customer\",\"phone\":\"0123456789\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result.firstName").value("Updated"))
                .andExpect(jsonPath("$.result.email").value("customer@example.org"))
                .andExpect(jsonPath("$.result.orders").doesNotExist());
        assertFalse(orders.wasInitialized());
        api.perform(put("/customers/edit-profile/42").contentType("application/json")
                        .content("{\"firstName\":\"\",\"lastName\":\"Customer\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginCreatesNewSessionAndLogoutInvalidatesIt() throws Exception {
        MockMvc api = api();
        when(accounts.authenticateUser(any(LoginRequest.class))).thenReturn(user);
        when(accounts.findSessionUser(42)).thenReturn(user);
        MockHttpSession oldSession = new MockHttpSession();

        MockHttpSession session = (MockHttpSession) api.perform(post("/customers/login")
                        .session(oldSession)
                        .contentType("application/json")
                        .content("{\"email\":\"customer@example.org\",\"password\":\"legacy-password\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result.role").value("CUSTOMER"))
                .andExpect(jsonPath("$.result.password").doesNotExist())
                .andReturn().getRequest().getSession(false);

        assertTrue(oldSession.isInvalid());
        assertNotNull(session);
        api.perform(get("/customers/session").session(session)).andExpect(status().isOk());
        api.perform(delete("/customers/session").session(session)).andExpect(status().isNoContent());
        assertTrue(session.isInvalid());
        api.perform(get("/customers/session")).andExpect(status().isUnauthorized());
    }

    @Test
    void publicSignupCannotSetRoleAndStaffSignupRequiresAdmin() throws Exception {
        MockMvc api = api();
        String signup = "{\"firstName\":\"Store\",\"lastName\":\"Customer\","
                + "\"email\":\"customer@example.org\",\"password\":\"strong-password\",\"role\":\"ADMIN\",\"id\":42}";
        api.perform(post("/customers/signup").contentType("application/json").content(signup))
                .andExpect(status().isOk());
        verify(accounts).createAccount(any(SignupRequest.class), eq(Role.CUSTOMER));
        api.perform(post("/customers/signup/delivery").contentType("application/json").content(signup))
                .andExpect(status().isUnauthorized());
        api.perform(put("/customers/password").contentType("application/json").content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordReturnsUnauthorizedAndRetiredLoginRoutesAreGone() throws Exception {
        MockMvc api = api();
        when(accounts.authenticateUser(any(LoginRequest.class)))
                .thenThrow(new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        api.perform(post("/customers/login").contentType("application/json")
                        .content("{\"email\":\"customer@example.org\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());
        api.perform(post("/customers/oauth/google")).andExpect(status().isNotFound());
        api.perform(post("/customers/otp/verify")).andExpect(status().isNotFound());
    }

    @Test
    void legacyPasswordUpgradesAndSubsequentLoginChecksHash() throws Exception {
        UserRepository repository = mock(UserRepository.class);
        UserServiceImpl service = new UserServiceImpl();
        ReflectionTestUtils.setField(service, "userRepo", repository);
        user.setId(42);
        when(repository.findByEmailIgnoreCase("CUSTOMER@example.org")).thenReturn(Optional.of(user));
        when(repository.replacePassword(eq(42), eq("legacy-password"), anyString())).thenReturn(1);

        assertSame(user, service.authenticateUser(new LoginRequest(" CUSTOMER@example.org ", "legacy-password")));
        ArgumentCaptor<String> hash = ArgumentCaptor.forClass(String.class);
        verify(repository).replacePassword(eq(42), eq("legacy-password"), hash.capture());
        assertTrue(hash.getValue().startsWith("{bcrypt}"));
        user.setPassword(hash.getValue());
        assertSame(user, service.authenticateUser(new LoginRequest("CUSTOMER@example.org", "legacy-password")));
        assertThrows(ResponseStatusException.class,
                () -> service.authenticateUser(new LoginRequest("CUSTOMER@example.org", "wrong-password")));
        assertFalse(new ObjectMapper().writeValueAsString(user).contains("\"password\""));
    }
}
