package org.pashupulse.modules.animal;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "passport_timelines")
public class PassportTimeline {

    @Id
    private String id;

    @Column(name = "animal_id", nullable = false)
    private String animalId;

    @Column(name = "event_date", nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String title;

    @Column(name = "event_type", nullable = false)
    private String type; // registration, symptom, vaccination, treatment

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(nullable = false)
    private String actor;

    @Column(name = "status_badge")
    private String statusBadge;

    public PassportTimeline() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getAnimalId() { return animalId; }
    public void setAnimalId(String animalId) { this.animalId = animalId; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getActor() { return actor; }
    public void setActor(String actor) { this.actor = actor; }

    public String getStatusBadge() { return statusBadge; }
    public void setStatusBadge(String statusBadge) { this.statusBadge = statusBadge; }
}

