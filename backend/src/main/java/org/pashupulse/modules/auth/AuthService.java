package org.pashupulse.modules.auth;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.exception.BadRequestException;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.modules.user.Role;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserDto;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
public class AuthService {

    private static final String DUMMY_BCRYPT_HASH = "$2a$10$wT5f2rN6gqZ6GZ8Y4U7ZeuX2.X8y6Z0h0X8y6Z0h0X8y6Z0h0X8y6";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final LoginRateLimiter loginRateLimiter;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider) {
        this(userRepository, passwordEncoder, jwtTokenProvider, new LoginRateLimiter(5, 900));
    }

    @Autowired
    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       LoginRateLimiter loginRateLimiter) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.loginRateLimiter = loginRateLimiter != null ? loginRateLimiter : new LoginRateLimiter(5, 900);
    }

    // DEMO SEED DISABLED — do not auto-seed demo users on startup
    // @PostConstruct
    @Transactional
    public void seedInitialDemoUsers() {
        if (false) { // disabled — was: userRepository.count() == 0
            // 1. Farmer Demo
            User farmer = new User();
            farmer.setName("Ramesh Patil");
            farmer.setMobile("9876543210");
            farmer.setEmail("farmer@pashu.in");
            farmer.setPasswordHash(passwordEncoder.encode("password123"));
            farmer.setRole(Role.ROLE_FARMER);
            farmer.setVillagePincode("Shirwal, 412801");
            farmer.setLivestockCount("4 Cows, 2 Buffaloes");
            userRepository.save(farmer);

            // 2. Vet Demo
            User vet = new User();
            vet.setName("Dr. Sunita Deshmukh");
            vet.setMobile("9876543211");
            vet.setEmail("vet@pashu.in");
            vet.setPasswordHash(passwordEncoder.encode("password123"));
            vet.setRole(Role.ROLE_VET);
            vet.setVetRegNo("MSVC-2024-9842");
            vet.setDistrictAssigned("Satara, Karad Taluka");
            userRepository.save(vet);

            // 3. Officer Demo
            User officer = new User();
            officer.setName("Vikram Kulkarni");
            officer.setMobile("9876543212");
            officer.setEmail("officer@pashu.in");
            officer.setPasswordHash(passwordEncoder.encode("password123"));
            officer.setRole(Role.ROLE_OFFICER);
            officer.setDepartment("State Animal Husbandry Dept");
            officer.setJurisdiction("District Epidemiologist, Pune Division");
            userRepository.save(officer);
        }
    }

    public AuthResponseDto login(LoginRequest request) {
        return login(request, null);
    }

    public AuthResponseDto login(LoginRequest request, String clientIp) {
        if (request == null || request.getIdentifier() == null || request.getIdentifier().trim().isBlank()) {
            throw new BadRequestException("Identifier (mobile or email) is required.");
        }

        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new BadRequestException("Password is required.");
        }

        String identifier = request.getIdentifier().trim();

        // Step 14.10 / LOW-03: Rate limit failed login attempts (checked BEFORE DB existence check)
        loginRateLimiter.checkRateLimit(identifier, clientIp);

        Optional<User> userOpt = userRepository.findByMobile(identifier);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(identifier);
        }

        if (userOpt.isEmpty()) {
            // Mitigate side-channel timing attacks: execute dummy BCrypt check
            passwordEncoder.matches(request.getPassword(), DUMMY_BCRYPT_HASH);
            loginRateLimiter.recordFailedAttempt(identifier, clientIp);
            throw new BadCredentialsException("Invalid credentials");
        }

        User user = userOpt.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            loginRateLimiter.recordFailedAttempt(identifier, clientIp);
            throw new BadCredentialsException("Invalid credentials");
        }

        // Reset failed login counter upon successful authentication
        loginRateLimiter.recordSuccess(identifier, clientIp);

        String token = jwtTokenProvider.generateToken(user.getId().toString(), user.getRole().name(), user.getName());
        String targetRoute = switch (user.getRole()) {
            case ROLE_FARMER -> "/farmer";
            case ROLE_VET, ROLE_PARAVET -> "/vet";
            case ROLE_OFFICER, ROLE_ADMIN -> "/officer";
        };

        return new AuthResponseDto(true, token, UserDto.fromEntity(user), targetRoute);
    }

    @Transactional
    public AuthResponseDto signup(SignupRequest request) {
        if (request == null || request.getMobile() == null || request.getMobile().trim().isBlank()) {
            throw new BadRequestException("Mobile number is required.");
        }

        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new BadRequestException("Password is required.");
        }

        if (userRepository.existsByMobile(request.getMobile())) {
            throw new BadRequestException("Mobile number is already registered.");
        }
        // Security Hardening (Step 14.1 / CRIT-01):
        // Public self-registration is strictly restricted to ROLE_FARMER.
        // Client-supplied roles (e.g. "vet", "officer", "admin") are untrusted and must never grant privileged roles.
        Role role = Role.ROLE_FARMER;

        User user = new User();
        user.setName(request.getFullName());
        user.setMobile(request.getMobile());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setVillagePincode(request.getVillagePincode());
        user.setLivestockCount(request.getLivestockCount());
        user.setVetRegNo(request.getVetRegNo());
        user.setDistrictAssigned(request.getDistrictAssigned());
        user.setDepartment(request.getDepartment());
        user.setJurisdiction(request.getJurisdiction());
        user.setCreatedAt(Instant.now());

        User savedUser = userRepository.save(user);
        String token = jwtTokenProvider.generateToken(savedUser.getId().toString(), savedUser.getRole().name(), savedUser.getName());
        String targetRoute = switch (savedUser.getRole()) {
            case ROLE_FARMER -> "/farmer";
            case ROLE_VET, ROLE_PARAVET -> "/vet";
            case ROLE_OFFICER, ROLE_ADMIN -> "/officer";
        };

        return new AuthResponseDto(true, token, UserDto.fromEntity(savedUser), targetRoute);
    }
}

