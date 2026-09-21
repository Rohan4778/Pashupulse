package org.pashupulse.modules.auth;

import jakarta.validation.constraints.NotBlank;

public class LoginRequest {

    @NotBlank(message = "Identifier (mobile or email) is required")
    private String identifier;

    private String password;
    private String role;
    private String otp;
    private Boolean isOtp;

    public LoginRequest() {}

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }

    public Boolean getIsOtp() { return isOtp; }
    public void setIsOtp(Boolean isOtp) { this.isOtp = isOtp; }
}

