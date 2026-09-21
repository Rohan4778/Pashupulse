package org.pashupulse.modules.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class SignupRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Mobile number is required")
    private String mobile;

    private String email;
    private String password;

    @NotNull(message = "Role is required")
    private String role; // farmer, vet, officer

    private String villagePincode;
    private String livestockCount;
    private String vetRegNo;
    private String districtAssigned;
    private String department;
    private String jurisdiction;

    public SignupRequest() {}

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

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
}

