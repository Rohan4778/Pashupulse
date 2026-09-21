package org.pashupulse.modules.user;

public class UserDto {

    private String id;
    private String name;
    private String mobile;
    private String email;
    private String role;
    private String language;
    private String villagePincode;
    private String livestockCount;
    private String vetRegNo;
    private String districtAssigned;
    private String department;
    private String jurisdiction;
    private String createdAt;

    public UserDto() {}

    public static UserDto fromEntity(User user) {
        if (user == null) return null;
        UserDto dto = new UserDto();
        dto.setId(user.getId() != null ? user.getId().toString() : null);
        dto.setName(user.getName());
        dto.setMobile(user.getMobile());
        dto.setEmail(user.getEmail());

        if (user.getRole() != null) {
            String roleStr = user.getRole().name().replace("ROLE_", "").toLowerCase();
            dto.setRole(roleStr);
        }

        dto.setLanguage(user.getPreferredLanguage() != null ? user.getPreferredLanguage() : "en");
        dto.setVillagePincode(user.getVillagePincode());
        dto.setLivestockCount(user.getLivestockCount());
        dto.setVetRegNo(user.getVetRegNo());
        dto.setDistrictAssigned(user.getDistrictAssigned());
        dto.setDepartment(user.getDepartment());
        dto.setJurisdiction(user.getJurisdiction());
        dto.setCreatedAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null);
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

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

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}

