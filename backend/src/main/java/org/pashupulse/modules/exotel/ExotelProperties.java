package org.pashupulse.modules.exotel;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration properties for Exotel integration.
 * In this transport phase, no external API credentials are required.
 */
@Component
@ConfigurationProperties(prefix = "pashupulse.exotel")
public class ExotelProperties {

    private boolean enabled = false;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}

