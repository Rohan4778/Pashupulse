package org.pashupulse.modules.ivr;

import jakarta.validation.constraints.NotBlank;

public class IVRSessionStartRequest {

    @NotBlank(message = "callerPhone is required")
    private String callerPhone;

    private String language; // mr, hi, en
    private String farmerId;

    public IVRSessionStartRequest() {}

    public IVRSessionStartRequest(String callerPhone, String language) {
        this.callerPhone = callerPhone;
        this.language = language;
    }

    public String getCallerPhone() { return callerPhone; }
    public void setCallerPhone(String callerPhone) { this.callerPhone = callerPhone; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public String getFarmerId() { return farmerId; }
    public void setFarmerId(String farmerId) { this.farmerId = farmerId; }
}

