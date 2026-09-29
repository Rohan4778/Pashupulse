package org.pashupulse.modules.farm;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.pashupulse.config.JwtAuthenticationFilter;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.config.SecurityConfig;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.Collections;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@DisplayName("Step 14.6 / MED-03: Farm Creation Owner Authorization & Security Tests")
class FarmSecurityTest {

    // =========================================================================
    // Nested Suite 1: Service-Layer Ownership Authorization Unit Tests
    // =========================================================================
    @Nested
    @ExtendWith(MockitoExtension.class)
    @DisplayName("Service-Layer Ownership Enforcement Unit Tests")
    class ServiceLayerOwnershipTests {

        @Mock
        private FarmRepository farmRepository;

        @Mock
        private UserRepository userRepository;

        private FarmService farmService;

        private final UUID authenticatedFarmerId = UUID.fromString("11111111-1111-1111-1111-111111111111");
        private final UUID anotherFarmerId = UUID.fromString("22222222-2222-2222-2222-222222222222");

        @BeforeEach
        void setUp() {
            farmService = new FarmService(farmRepository, userRepository);
        }

        private void mockSaveSuccess() {
            when(farmRepository.save(any(Farm.class))).thenAnswer(invocation -> {
                Farm farm = invocation.getArgument(0);
                if (farm.getId() == null) {
                    farm.setId(UUID.randomUUID());
                }
                return farm;
            });
        }

        @AfterEach
        void tearDown() {
            SecurityContextHolder.clearContext();
        }

        private void authenticateAsFarmer(UUID userId) {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    userId.toString(),
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_FARMER"))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);
        }

        private void authenticateAsVet(UUID userId) {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    userId.toString(),
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_VET"))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);
        }

        private void authenticateAsOfficer(UUID userId) {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    userId.toString(),
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_OFFICER"))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);
        }

        private FarmCreateRequest createValidRequest() {
            FarmCreateRequest req = new FarmCreateRequest();
            req.setFarmName("Green Valley Dairy");
            req.setVillage("Shirwal");
            req.setTaluka("Khandala");
            req.setDistrict("Satara");
            req.setLatitude(17.6805);
            req.setLongitude(74.0183);
            req.setBiosecurityScore(85);
            return req;
        }

        @Test
        @DisplayName("1. FARMER creates a farm with their own farmerId -> succeeds")
        void testFarmerCreatesFarmWithOwnFarmerId_succeeds() {
            mockSaveSuccess();
            authenticateAsFarmer(authenticatedFarmerId);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(authenticatedFarmerId);

            Farm result = farmService.createFarm(request);

            assertNotNull(result);
            assertEquals(authenticatedFarmerId, result.getFarmerId(), "Farm owner must be authenticated farmer");
            assertEquals("Green Valley Dairy", result.getFarmName());

            ArgumentCaptor<Farm> captor = ArgumentCaptor.forClass(Farm.class);
            verify(farmRepository).save(captor.capture());
            assertEquals(authenticatedFarmerId, captor.getValue().getFarmerId());
        }

        @Test
        @DisplayName("2. FARMER submits another farmer's farmerId -> cannot create a farm owned by that farmer")
        void testFarmerSubmitsAnotherFarmerId_cannotCreateFarmOwnedByOtherFarmer() {
            mockSaveSuccess();
            authenticateAsFarmer(authenticatedFarmerId);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(anotherFarmerId); // Attempting to bind farm to another farmer

            Farm result = farmService.createFarm(request);

            assertNotNull(result);
            assertNotEquals(anotherFarmerId, result.getFarmerId(), "Farm must NOT be owned by the other farmer");
            assertEquals(authenticatedFarmerId, result.getFarmerId(), "Farm must be owned by the authenticated farmer");
        }

        @Test
        @DisplayName("3. Verify the persisted farm owner is the authenticated farmer, not the client-supplied ID")
        void testPersistedFarmOwnerIsAuthenticatedFarmerNotClientSuppliedId() {
            mockSaveSuccess();
            authenticateAsFarmer(authenticatedFarmerId);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(anotherFarmerId); // Attacker supplies another farmer's ID

            farmService.createFarm(request);

            ArgumentCaptor<Farm> captor = ArgumentCaptor.forClass(Farm.class);
            verify(farmRepository).save(captor.capture());
            Farm persistedFarm = captor.getValue();

            assertNotNull(persistedFarm);
            assertEquals(authenticatedFarmerId, persistedFarm.getFarmerId(),
                    "Persisted entity farmerId must be the authenticated farmer");
            assertNotEquals(anotherFarmerId, persistedFarm.getFarmerId(),
                    "Persisted entity farmerId must NOT be the client-supplied ID");
        }

        @Test
        @DisplayName("4. FARMER with null/missing farmerId in request -> derives owner from authentication and succeeds")
        void testFarmerWithNullFarmerId_derivesOwnerFromAuthentication() {
            mockSaveSuccess();
            authenticateAsFarmer(authenticatedFarmerId);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(null); // Missing farmerId in request

            Farm result = farmService.createFarm(request);

            assertNotNull(result);
            assertEquals(authenticatedFarmerId, result.getFarmerId(),
                    "Missing farmerId must be safely derived from authenticated farmer principal");

            ArgumentCaptor<Farm> captor = ArgumentCaptor.forClass(Farm.class);
            verify(farmRepository).save(captor.capture());
            assertEquals(authenticatedFarmerId, captor.getValue().getFarmerId());
        }

        @Test
        @DisplayName("4b. FARMER authenticated with mobile principal -> resolves UUID from UserRepository")
        void testFarmerWithMobilePrincipal_resolvesUuidFromUserRepository() {
            mockSaveSuccess();
            String mobile = "9876543210";
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    mobile,
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_FARMER"))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);

            User mockUser = new User();
            mockUser.setId(authenticatedFarmerId);
            mockUser.setMobile(mobile);
            when(userRepository.findByMobile(mobile)).thenReturn(Optional.of(mockUser));

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(anotherFarmerId); // Client supplies another ID

            Farm result = farmService.createFarm(request);

            assertNotNull(result);
            assertEquals(authenticatedFarmerId, result.getFarmerId(),
                    "Must resolve farmer UUID via mobile lookup and override client-supplied ID");
        }

        @Test
        @DisplayName("4c. FARMER with unresolvable identity -> throws AccessDeniedException")
        void testFarmerWithUnresolvableIdentity_throwsAccessDeniedException() {
            String unknownPrincipal = "unknown-user";
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    unknownPrincipal,
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_FARMER"))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);
            when(userRepository.findByMobile(unknownPrincipal)).thenReturn(Optional.empty());

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(authenticatedFarmerId);

            assertThrows(AccessDeniedException.class, () -> farmService.createFarm(request));
            verify(farmRepository, never()).save(any(Farm.class));
        }

        @Test
        @DisplayName("5a. Operational role (VET) retains existing behavior -> can create farm for target farmer")
        void testOperationalRoleVet_canSpecifyTargetFarmerId() {
            mockSaveSuccess();
            UUID vetId = UUID.randomUUID();
            authenticateAsVet(vetId);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(anotherFarmerId); // VET registering farm on behalf of farmer

            Farm result = farmService.createFarm(request);

            assertNotNull(result);
            assertEquals(anotherFarmerId, result.getFarmerId(), "VET must be allowed to specify target farmerId");

            ArgumentCaptor<Farm> captor = ArgumentCaptor.forClass(Farm.class);
            verify(farmRepository).save(captor.capture());
            assertEquals(anotherFarmerId, captor.getValue().getFarmerId());
        }

        @Test
        @DisplayName("5b. Operational role (OFFICER) retains existing behavior -> can create farm for target farmer")
        void testOperationalRoleOfficer_canSpecifyTargetFarmerId() {
            mockSaveSuccess();
            UUID officerId = UUID.randomUUID();
            authenticateAsOfficer(officerId);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(anotherFarmerId); // Officer registering farm on behalf of farmer

            Farm result = farmService.createFarm(request);

            assertNotNull(result);
            assertEquals(anotherFarmerId, result.getFarmerId(), "Officer must be allowed to specify target farmerId");

            ArgumentCaptor<Farm> captor = ArgumentCaptor.forClass(Farm.class);
            verify(farmRepository).save(captor.capture());
            assertEquals(anotherFarmerId, captor.getValue().getFarmerId());
        }

        @Test
        @DisplayName("5c. Operational role with null farmerId and unresolvable user -> throws IllegalArgumentException")
        void testOperationalRoleWithoutFarmerIdAndUnresolvableIdentity_throwsIllegalArgumentException() {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    "officer-user-no-uuid",
                    null,
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_OFFICER"))
            );
            SecurityContextHolder.getContext().setAuthentication(auth);

            FarmCreateRequest request = createValidRequest();
            request.setFarmerId(null);

            assertThrows(IllegalArgumentException.class, () -> farmService.createFarm(request));
            verify(farmRepository, never()).save(any(Farm.class));
        }
    }

    // =========================================================================
    // Nested Suite 2: Controller RBAC & Security HTTP Endpoint Tests
    // =========================================================================
    @Nested
    @WebMvcTest(FarmController.class)
    @Import({SecurityConfig.class, JwtAuthenticationFilter.class})
    @DisplayName("Controller RBAC & Unauthenticated Endpoint Security Tests")
    class ControllerSecurityTests {

        @Autowired
        private MockMvc mockMvc;

        @MockBean
        private FarmService farmService;

        @MockBean
        private JwtTokenProvider jwtTokenProvider;

        @MockBean
        private UserRepository userRepository;

        private final ObjectMapper objectMapper = new ObjectMapper();

        private FarmCreateRequest createValidRequest() {
            FarmCreateRequest req = new FarmCreateRequest();
            req.setFarmerId(UUID.randomUUID());
            req.setFarmName("Patil Dairy Farm");
            req.setVillage("Shirwal");
            req.setTaluka("Khandala");
            req.setDistrict("Satara");
            req.setLatitude(17.6805);
            req.setLongitude(74.0183);
            req.setBiosecurityScore(80);
            return req;
        }

        @Test
        @DisplayName("6. Unauthenticated request to POST /api/v1/farms -> rejected with 403 Forbidden")
        void testUnauthenticatedPostFarms_rejected() throws Exception {
            FarmCreateRequest request = createValidRequest();

            mockMvc.perform(post("/api/v1/farms")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isForbidden());

            verify(farmService, never()).createFarm(any());
        }

        @Test
        @DisplayName("7. FARMER can POST /api/v1/farms -> 201 Created")
        @WithMockUser(username = "9876543210", roles = {"FARMER"})
        void testFarmerCanCreateFarm() throws Exception {
            FarmCreateRequest request = createValidRequest();
            Farm savedFarm = new Farm();
            savedFarm.setId(UUID.randomUUID());
            savedFarm.setFarmerId(UUID.randomUUID());
            savedFarm.setFarmName(request.getFarmName());
            savedFarm.setVillage(request.getVillage());
            savedFarm.setTaluka(request.getTaluka());
            savedFarm.setDistrict(request.getDistrict());
            savedFarm.setLatitude(request.getLatitude());
            savedFarm.setLongitude(request.getLongitude());
            savedFarm.setBiosecurityScore(80);
            savedFarm.setCreatedAt(Instant.now());

            when(farmService.createFarm(any(FarmCreateRequest.class))).thenReturn(savedFarm);

            mockMvc.perform(post("/api/v1/farms")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true))
                    .andExpect(jsonPath("$.data.farmName").value("Patil Dairy Farm"));
        }

        @Test
        @DisplayName("8. VET can POST /api/v1/farms -> 201 Created")
        @WithMockUser(username = "vet-1", roles = {"VET"})
        void testVetCanCreateFarm() throws Exception {
            FarmCreateRequest request = createValidRequest();
            Farm savedFarm = new Farm();
            savedFarm.setId(UUID.randomUUID());
            savedFarm.setFarmerId(request.getFarmerId());
            savedFarm.setFarmName(request.getFarmName());
            savedFarm.setVillage(request.getVillage());
            savedFarm.setTaluka(request.getTaluka());
            savedFarm.setDistrict(request.getDistrict());
            savedFarm.setLatitude(request.getLatitude());
            savedFarm.setLongitude(request.getLongitude());
            savedFarm.setBiosecurityScore(80);
            savedFarm.setCreatedAt(Instant.now());

            when(farmService.createFarm(any(FarmCreateRequest.class))).thenReturn(savedFarm);

            mockMvc.perform(post("/api/v1/farms")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("9. OFFICER can POST /api/v1/farms -> 201 Created")
        @WithMockUser(username = "officer-1", roles = {"OFFICER"})
        void testOfficerCanCreateFarm() throws Exception {
            FarmCreateRequest request = createValidRequest();
            Farm savedFarm = new Farm();
            savedFarm.setId(UUID.randomUUID());
            savedFarm.setFarmerId(request.getFarmerId());
            savedFarm.setFarmName(request.getFarmName());
            savedFarm.setVillage(request.getVillage());
            savedFarm.setTaluka(request.getTaluka());
            savedFarm.setDistrict(request.getDistrict());
            savedFarm.setLatitude(request.getLatitude());
            savedFarm.setLongitude(request.getLongitude());
            savedFarm.setBiosecurityScore(80);
            savedFarm.setCreatedAt(Instant.now());

            when(farmService.createFarm(any(FarmCreateRequest.class))).thenReturn(savedFarm);

            mockMvc.perform(post("/api/v1/farms")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.success").value(true));
        }

        @Test
        @DisplayName("10. Unauthorized role (GUEST) is blocked from POST /api/v1/farms -> 403 Forbidden")
        @WithMockUser(username = "guest-1", roles = {"GUEST"})
        void testUnauthorizedRoleBlockedFromCreatingFarm() throws Exception {
            FarmCreateRequest request = createValidRequest();

            mockMvc.perform(post("/api/v1/farms")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(request)))
                    .andExpect(status().isForbidden());

            verify(farmService, never()).createFarm(any());
        }
    }
}

