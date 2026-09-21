package org.pashupulse.modules.user;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String mobile;

    @Column(unique = true)
    private String email;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(name = "preferred_language")
    private String preferredLanguage = "en";

    @Column(name = "village_pincode")
    private String villagePincode;

    @Column(name = "livestock_count")
    private String livestockCount;

    @Column(name = "vet_reg_no")
    private String vetRegNo;

    @Column(name = "district_assigned")
    private String districtAssigned;

    @Column(name = "department")
    private String department;

    @Column(name = "jurisdiction")
    private String jurisdiction;

    @Column(name = "is_active")
    private Boolean isActive = true;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    public User() {}

    public User(String name, String mobile, String email, String passwordHash, Role role) {
        this.name = name;
        this.mobile = mobile;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }

    public String getVillagePincode() { return villagePincode; }
    public void setVillagePincode(String villagePincode) { this.villagePincode = villagePincode; }

    public String getLivestockCount() { return livestockCount; }
    public void setLivestockCount(String livestockCount) { this.livestockCount = livestockCount; }

    public String getVetRegNo() { return vetRegNo; }
    public void setVetRegNo(String vetRegNo) { this.vetRegNo = vetRegNo; }

    public String getDistrictAssigned() { return districtAssigned; }
    public void setDistrictAssigned(String districtAssigned) { this.districtAssigned = districtAssigned; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getJurisdiction() { return jurisdiction; }
    public void setJurisdiction(String jurisdiction) { this.jurisdiction = jurisdiction; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

