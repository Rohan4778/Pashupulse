package org.pashupulse.modules.auth;

import org.pashupulse.modules.user.UserDto;

public class AuthResponseDto {

    private boolean success;
    private String token;
    private UserDto user;
    private String targetRoute;

    public AuthResponseDto() {}

    public AuthResponseDto(boolean success, String token, UserDto user, String targetRoute) {
        this.success = success;
        this.token = token;
        this.user = user;
        this.targetRoute = targetRoute;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public String getTargetRoute() { return targetRoute; }
    public void setTargetRoute(String targetRoute) { this.targetRoute = targetRoute; }
}
