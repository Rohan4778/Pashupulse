package org.pashupulse.common.exception;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("Global Exception Handling & Sensitive Information Leakage Prevention Tests (LOW-01)")
class GlobalExceptionHandlerTest {

    private MockMvc mockMvc;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public static class TestValidationDto {
        @NotBlank(message = "Field 'name' is required")
        private String name;

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }

    @RestController
    @RequestMapping("/test-api")
    static class TestExceptionController {

        @GetMapping("/unexpected-runtime")
        public String throwUnexpectedRuntime() {
            throw new RuntimeException("CRITICAL DATABASE FAILURE: SELECT * FROM tbl_user WHERE password_hash = 'secret123' at path /etc/pashupulse/keys/jwt.key");
        }

        @GetMapping("/sql-data-access")
        public String throwDataAccess() {
            throw new DataIntegrityViolationException("ERROR: duplicate key value violates unique constraint 'idx_users_mobile' Key (mobile)=(9876543210) already exists.");
        }

        @GetMapping("/null-pointer")
        public String throwNullPointer() {
            throw new NullPointerException("Null reference encountered in internal token encryption provider");
        }

        @GetMapping("/not-found")
        public String throwNotFound() {
            throw new ResourceNotFoundException("Resource not found with id: res-12345");
        }

        @GetMapping("/bad-request")
        public String throwBadRequest() {
            throw new BadRequestException("Invalid request parameter: startDate must precede endDate");
        }

        @GetMapping("/access-denied")
        public String throwAccessDenied() {
            throw new AccessDeniedException("Access is denied to this sensitive resource");
        }

        @GetMapping("/auth-failure")
        public String throwAuthFailure() {
            throw new BadCredentialsException("Invalid authentication credentials");
        }

        @GetMapping("/rate-limit")
        public String throwRateLimit() {
            throw new RateLimitExceededException("Too many failed login attempts. Please try again later.");
        }

        @PostMapping("/validate")
        public String testValidation(@Valid @RequestBody TestValidationDto dto) {
            return "valid";
        }
    }

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .standaloneSetup(new TestExceptionController())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("1. Unexpected RuntimeException returns 500 and scrubs internal stack/SQL details")
    void testUnexpectedRuntimeException_ScrubsSensitiveInformation() throws Exception {
        MvcResult result = mockMvc.perform(get("/test-api/unexpected-runtime"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.error").value("Internal Server Error"))
                .andExpect(jsonPath("$.message").value("An internal server error occurred."))
                .andExpect(jsonPath("$.path").value("/test-api/unexpected-runtime"))
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        assertFalse(responseBody.contains("CRITICAL DATABASE FAILURE"), "Response must not leak internal failure details");
        assertFalse(responseBody.contains("password_hash"), "Response must not leak column names or hashes");
        assertFalse(responseBody.contains("secret123"), "Response must not leak secrets");
        assertFalse(responseBody.contains("/etc/pashupulse"), "Response must not leak filesystem paths");
        assertFalse(responseBody.contains("Exception"), "Response must not leak class names or traces");
    }

    @Test
    @DisplayName("2. Database DataAccessException returns 500 and scrubs SQL/constraint details")
    void testDataAccessException_ScrubsDatabaseDetails() throws Exception {
        MvcResult result = mockMvc.perform(get("/test-api/sql-data-access"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(500))
                .andExpect(jsonPath("$.error").value("Internal Server Error"))
                .andExpect(jsonPath("$.message").value("An internal server error occurred."))
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        assertFalse(responseBody.contains("idx_users_mobile"), "Response must not leak index names");
        assertFalse(responseBody.contains("9876543210"), "Response must not leak mobile numbers or data from constraints");
        assertFalse(responseBody.contains("violates unique constraint"), "Response must not leak SQL constraint text");
    }

    @Test
    @DisplayName("3. NullPointerException returns 500 and scrubs internal message")
    void testNullPointerException_ScrubsInternalMessage() throws Exception {
        MvcResult result = mockMvc.perform(get("/test-api/null-pointer"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("An internal server error occurred."))
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        assertFalse(responseBody.contains("token encryption provider"), "Response must not leak internal component details");
    }

    @Test
    @DisplayName("4. ResourceNotFoundException returns 404 with appropriate user-facing message")
    void testResourceNotFoundException_Preserves404AndMessage() throws Exception {
        mockMvc.perform(get("/test-api/not-found"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Resource not found with id: res-12345"))
                .andExpect(jsonPath("$.path").value("/test-api/not-found"));
    }

    @Test
    @DisplayName("5. BadRequestException returns 400 with expected error message")
    void testBadRequestException_Preserves400AndMessage() throws Exception {
        mockMvc.perform(get("/test-api/bad-request"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value("Invalid request parameter: startDate must precede endDate"))
                .andExpect(jsonPath("$.path").value("/test-api/bad-request"));
    }

    @Test
    @DisplayName("6. AccessDeniedException returns 403 Forbidden")
    void testAccessDeniedException_Preserves403() throws Exception {
        mockMvc.perform(get("/test-api/access-denied"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.error").value("Forbidden"))
                .andExpect(jsonPath("$.message").value("Access is denied to this sensitive resource"));
    }

    @Test
    @DisplayName("7. AuthenticationException returns 401 Unauthorized with client-safe message")
    void testAuthenticationException_Preserves401() throws Exception {
        mockMvc.perform(get("/test-api/auth-failure"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").value("Invalid credentials"));
    }

    @Test
    @DisplayName("8. MethodArgumentNotValidException returns 400 with validation details")
    void testValidationFailure_Preserves400AndFieldErrors() throws Exception {
        TestValidationDto invalidDto = new TestValidationDto();
        invalidDto.setName(""); // Blank violates @NotBlank

        mockMvc.perform(post("/test-api/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidDto)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value("Validation failed for one or more fields"))
                .andExpect(jsonPath("$.details.name").value("Field 'name' is required"));
    }

    @Test
    @DisplayName("9. RateLimitExceededException returns 429 Too Many Requests")
    void testRateLimitExceeded_Returns429() throws Exception {
        mockMvc.perform(get("/test-api/rate-limit"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(429))
                .andExpect(jsonPath("$.error").value("Too Many Requests"))
                .andExpect(jsonPath("$.message").value("Too many failed login attempts. Please try again later."));
    }
}

