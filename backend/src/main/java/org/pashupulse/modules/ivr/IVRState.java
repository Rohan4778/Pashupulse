package org.pashupulse.modules.ivr;

/**
 * Finite states for the IVR voice call state machine.
 */
public enum IVRState {
    START,
    LANGUAGE_SELECTION,
    MAIN_MENU,
    ANIMAL_SELECTION,
    SYMPTOM_SELECTION,
    CONFIRMATION,
    EMERGENCY_ANIMAL_SELECTION,
    EMERGENCY_CONFIRMATION,
    SUBMITTING,
    COMPLETED,
    FAILED
}

