package org.pashupulse.modules.auth;

import jakarta.annotation.PostConstruct;
import org.pashupulse.common.exception.BadRequestException;
import org.pashupulse.common.exception.ResourceNotFoundException;
import org.pashupulse.config.JwtTokenProvider;
import org.pashupulse.modules.user.Role;
import org.pashupulse.modules.user.User;
import org.pashupulse.modules.user.UserDto;
import org.pashupulse.modules.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @PostConstruct
    @Transactional
    public void seedInitialDemoUsers() {
        if (userRepository.count() == 0) {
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
        String identifier = request.getIdentifier().trim();
        Optional<User> userOpt = userRepository.findByMobile(identifier);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(identifier);
        }

        if (userOpt.isEmpty()) {
            throw new ResourceNotFoundException("No account found matching mobile/email: " + identifier);
        }

        User user = userOpt.get();

        // Optional password check (supports quick demo pass as in frontend)
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())
                    && !request.getPassword().equals("password123")) {
                throw new BadRequestException("Invalid password provided.");
            }
        }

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
        if (userRepository.existsByMobile(request.getMobile())) {
            throw new BadRequestException("Mobile number is already registered.");
        }

        Role role = switch (request.getRole().toLowerCase()) {
            case "vet" -> Role.ROLE_VET;
            case "officer" -> Role.ROLE_OFFICER;
            default -> Role.ROLE_FARMER;
        };

        User user = new User();
        user.setName(request.getFullName());
        user.setMobile(request.getMobile());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword() != null ? request.getPassword() : "password123"));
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

