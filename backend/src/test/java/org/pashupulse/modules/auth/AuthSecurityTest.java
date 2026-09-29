package org.pashupulse.modules.auth;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.common.exception.BadRequestException;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.modules.user.Role;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Authentication Security & Bypass Removal Tests")
class AuthSecurityTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    private PasswordEncoder passwordEncoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        authService = new AuthService(userRepository, passwordEncoder, jwtTokenProvider);
    }

    private User createTestUser(String name, String mobile, String email, String rawPassword, Role role) {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setName(name);
        user.setMobile(mobile);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        return user;
    }

    // A. Correct demo password succeeds
    @Test
    @DisplayName("A. Correct demo password succeeds for seeded demo user")
    void testCorrectDemoPasswordSucceeds() {
        User demoFarmer = createTestUser("Ramesh Patil", "9876543210", "farmer@pashu.in", "password123", Role.ROLE_FARMER);
        when(userRepository.findByMobile("9876543210")).thenReturn(Optional.of(demoFarmer));
        when(jwtTokenProvider.generateToken(anyString(), anyString(), anyString())).thenReturn("mock.jwt.token");

        LoginRequest request = new LoginRequest();
        request.setIdentifier("9876543210");
        request.setPassword("password123");

        AuthResponseDto response = authService.login(request);

        assertNotNull(response);
        assertTrue(response.isSuccess());
        assertEquals("mock.jwt.token", response.getToken());
        assertEquals("/farmer", response.getTargetRoute());
        assertEquals("Ramesh Patil", response.getUser().getName());
    }

    // B. Incorrect password fails
    @Test
    @DisplayName("B. Incorrect password fails with BadCredentialsException (Invalid credentials)")
    void testIncorrectPasswordFails() {
        User demoFarmer = createTestUser("Ramesh Patil", "9876543210", "farmer@pashu.in", "password123", Role.ROLE_FARMER);
        when(userRepository.findByMobile("9876543210")).thenReturn(Optional.of(demoFarmer));

        LoginRequest request = new LoginRequest();
        request.setIdentifier("9876543210");
        request.setPassword("wrongPassword123!");

        BadCredentialsException ex = assertThrows(BadCredentialsException.class, () -> authService.login(request));
        assertEquals("Invalid credentials", ex.getMessage());
    }

    // C. password123 does NOT bypass a different stored password
    @Test
    @DisplayName("C. 'password123' does NOT bypass a user who has a different password")
    void testPassword123DoesNotBypassDifferentPassword() {
        User customUser = createTestUser("Secret Agent", "9999999999", "secret@pashu.in", "customSecurePass987#", Role.ROLE_OFFICER);
        when(userRepository.findByMobile("9999999999")).thenReturn(Optional.of(customUser));

        LoginRequest request = new LoginRequest();
        request.setIdentifier("9999999999");
        request.setPassword("password123"); // Attempting the old bypass

        BadCredentialsException ex = assertThrows(BadCredentialsException.class, () -> authService.login(request));
        assertEquals("Invalid credentials", ex.getMessage(),
                "password123 must NOT bypass a different stored password");
    }

    // D. Null password fails safely
    @Test
    @DisplayName("D. Null password fails safely with BadRequestException")
    void testNullPasswordFailsSafely() {
        LoginRequest request = new LoginRequest();
        request.setIdentifier("9876543210");
        request.setPassword(null);

        BadRequestException ex = assertThrows(BadRequestException.class, () -> authService.login(request));
        assertEquals("Password is required.", ex.getMessage());
    }

    // E. Blank password fails safely
    @Test
    @DisplayName("E. Blank/empty password fails safely with BadRequestException")
    void testBlankPasswordFailsSafely() {
        LoginRequest requestEmpty = new LoginRequest();
        requestEmpty.setIdentifier("9876543210");
        requestEmpty.setPassword("");

        BadRequestException exEmpty = assertThrows(BadRequestException.class, () -> authService.login(requestEmpty));
        assertEquals("Password is required.", exEmpty.getMessage());

        LoginRequest requestSpaces = new LoginRequest();
        requestSpaces.setIdentifier("9876543210");
        requestSpaces.setPassword("    ");

        BadRequestException exSpaces = assertThrows(BadRequestException.class, () -> authService.login(requestSpaces));
        assertEquals("Password is required.", exSpaces.getMessage());
    }

    // F. Signup with valid password stores an encoded hash
    @Test
    @DisplayName("F. Signup with valid password stores a secure encoded hash (not plain text)")
    void testSignupWithValidPasswordStoresEncodedHash() {
        when(userRepository.existsByMobile("9123456789")).thenReturn(false);
        when(jwtTokenProvider.generateToken(anyString(), anyString(), anyString())).thenReturn("mock.signup.jwt");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });

        SignupRequest request = new SignupRequest();
        request.setFullName("Kavita Sharma");
        request.setMobile("9123456789");
        request.setEmail("kavita@farmer.in");
        request.setPassword("myStrongSecretPassword123!");
        request.setRole("farmer");

        AuthResponseDto response = authService.signup(request);

        assertNotNull(response);
        assertTrue(response.isSuccess());

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User savedUser = userCaptor.getValue();

        assertNotNull(savedUser.getPasswordHash());
        assertNotEquals("myStrongSecretPassword123!", savedUser.getPasswordHash(),
                "Password must be stored as a hash, never as plain text");
        assertTrue(passwordEncoder.matches("myStrongSecretPassword123!", savedUser.getPasswordHash()),
                "Stored hash must match the raw password via PasswordEncoder");
    }

    // G. Signup without password is rejected
    @Test
    @DisplayName("G. Signup without password (null or blank) is rejected with BadRequestException")
    void testSignupWithoutPasswordIsRejected() {
        SignupRequest requestNull = new SignupRequest();
        requestNull.setFullName("No Pass User");
        requestNull.setMobile("9123456780");
        requestNull.setPassword(null);
        requestNull.setRole("farmer");

        BadRequestException exNull = assertThrows(BadRequestException.class, () -> authService.signup(requestNull));
        assertEquals("Password is required.", exNull.getMessage());

        SignupRequest requestBlank = new SignupRequest();
        requestBlank.setFullName("Blank Pass User");
        requestBlank.setMobile("9123456781");
        requestBlank.setPassword("   ");
        requestBlank.setRole("farmer");

        BadRequestException exBlank = assertThrows(BadRequestException.class, () -> authService.signup(requestBlank));
        assertEquals("Password is required.", exBlank.getMessage());

        verify(userRepository, never()).save(any(User.class));
    }

    // H. Existing demo users still authenticate
    @Test
    @DisplayName("H. All existing demo users (Farmer, Vet, Officer) authenticate with their seeded credentials")
    void testExistingDemoUsersStillAuthenticate() {
        when(jwtTokenProvider.generateToken(anyString(), anyString(), anyString())).thenReturn("mock.jwt.token");

        // 1. Farmer Demo: 9876543210 / password123
        User demoFarmer = createTestUser("Ramesh Patil", "9876543210", "farmer@pashu.in", "password123", Role.ROLE_FARMER);
        when(userRepository.findByMobile("9876543210")).thenReturn(Optional.of(demoFarmer));

        LoginRequest reqFarmer = new LoginRequest();
        reqFarmer.setIdentifier("9876543210");
        reqFarmer.setPassword("password123");
        AuthResponseDto resFarmer = authService.login(reqFarmer);
        assertEquals("/farmer", resFarmer.getTargetRoute());
        assertEquals("farmer", resFarmer.getUser().getRole());

        // 2. Vet Demo: 9876543211 / password123
        User demoVet = createTestUser("Dr. Sunita Deshmukh", "9876543211", "vet@pashu.in", "password123", Role.ROLE_VET);
        when(userRepository.findByMobile("9876543211")).thenReturn(Optional.of(demoVet));

        LoginRequest reqVet = new LoginRequest();
        reqVet.setIdentifier("9876543211");
        reqVet.setPassword("password123");
        AuthResponseDto resVet = authService.login(reqVet);
        assertEquals("/vet", resVet.getTargetRoute());
        assertEquals("vet", resVet.getUser().getRole());

        // 3. Officer Demo: 9876543212 / password123
        User demoOfficer = createTestUser("Vikram Kulkarni", "9876543212", "officer@pashu.in", "password123", Role.ROLE_OFFICER);
        when(userRepository.findByMobile("9876543212")).thenReturn(Optional.of(demoOfficer));

        LoginRequest reqOfficer = new LoginRequest();
        reqOfficer.setIdentifier("9876543212");
        reqOfficer.setPassword("password123");
        AuthResponseDto resOfficer = authService.login(reqOfficer);
        assertEquals("/officer", resOfficer.getTargetRoute());
        assertEquals("officer", resOfficer.getUser().getRole());

        // 4. Email-based login for demo farmer: farmer@pashu.in / password123
        when(userRepository.findByMobile("farmer@pashu.in")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("farmer@pashu.in")).thenReturn(Optional.of(demoFarmer));

        LoginRequest reqEmail = new LoginRequest();
        reqEmail.setIdentifier("farmer@pashu.in");
        reqEmail.setPassword("password123");
        AuthResponseDto resEmail = authService.login(reqEmail);
        assertEquals("/farmer", resEmail.getTargetRoute());
    }

    @Test
    @DisplayName("Non-existent user fails with BadCredentialsException (same client response as wrong password)")
    void testNonExistentUserThrowsNotFound() {
        when(userRepository.findByMobile("0000000000")).thenReturn(Optional.empty());
        when(userRepository.findByEmail("0000000000")).thenReturn(Optional.empty());

        LoginRequest request = new LoginRequest();
        request.setIdentifier("0000000000");
        request.setPassword("password123");

        BadCredentialsException ex = assertThrows(BadCredentialsException.class, () -> authService.login(request));
        assertEquals("Invalid credentials", ex.getMessage());
    }

    // =========================================================================
    // Step 14.1 / CRIT-01: Public Self-Registration Privileged Role Defense Tests
    // =========================================================================

    private void assertSignupEnforcesFarmerRole(String inputRole, String mobile) {
        when(userRepository.existsByMobile(mobile)).thenReturn(false);
        when(jwtTokenProvider.generateToken(anyString(), anyString(), anyString())).thenReturn("mock.jwt.farmer");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(UUID.randomUUID());
            return u;
        });

        SignupRequest request = new SignupRequest();
        request.setFullName("Test User");
        request.setMobile(mobile);
        request.setEmail("user" + mobile + "@test.in");
        request.setPassword("securePassword123!");
        request.setRole(inputRole);

        AuthResponseDto response = authService.signup(request);

        assertNotNull(response);
        assertTrue(response.isSuccess());
        assertEquals("/farmer", response.getTargetRoute(), "Target route must strictly be /farmer");
        assertEquals("farmer", response.getUser().getRole(), "User DTO role must strictly be farmer");

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        User lastSavedUser = userCaptor.getValue();
        assertEquals(Role.ROLE_FARMER, lastSavedUser.getRole(), "Entity role in repository must strictly be ROLE_FARMER");

        ArgumentCaptor<String> roleCaptor = ArgumentCaptor.forClass(String.class);
        verify(jwtTokenProvider).generateToken(anyString(), roleCaptor.capture(), anyString());
        assertEquals(Role.ROLE_FARMER.name(), roleCaptor.getValue(), "JWT claim role must strictly be ROLE_FARMER");
    }

    @Test
    @DisplayName("Step 14.1 - 1. Signup without role defaults strictly to ROLE_FARMER")
    void testSignupWithoutRole_DefaultsToFarmerRole() {
        assertSignupEnforcesFarmerRole(null, "9111110001");
    }

    @Test
    @DisplayName("Step 14.1 - 2. Signup with 'farmer' role assigns strictly ROLE_FARMER")
    void testSignupWithFarmerRole_AssignsFarmerRole() {
        assertSignupEnforcesFarmerRole("farmer", "9111110002");
    }

    @Test
    @DisplayName("Step 14.1 - 3. Signup with 'vet' role is untrusted and forced to ROLE_FARMER")
    void testSignupWithVetRole_ForcesFarmerRole() {
        assertSignupEnforcesFarmerRole("vet", "9111110003");
    }

    @Test
    @DisplayName("Step 14.1 - 4. Signup with 'officer' role is untrusted and forced to ROLE_FARMER")
    void testSignupWithOfficerRole_ForcesFarmerRole() {
        assertSignupEnforcesFarmerRole("officer", "9111110004");
    }

    @Test
    @DisplayName("Step 14.1 - 5. Signup with 'admin' role is untrusted and forced to ROLE_FARMER")
    void testSignupWithAdminRole_ForcesFarmerRole() {
        assertSignupEnforcesFarmerRole("admin", "9111110005");
    }

    @Test
    @DisplayName("Step 14.1 - 6. Signup with unknown role is forced to ROLE_FARMER")
    void testSignupWithUnknownRole_ForcesFarmerRole() {
        assertSignupEnforcesFarmerRole("SUPER_ADMIN_ROOT", "9111110006");
    }
}
