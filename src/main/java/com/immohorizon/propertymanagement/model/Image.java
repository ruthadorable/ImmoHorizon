package com.immohorizon.propertymanagement.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Entity
@Data
@Setter
@Getter
public class Image {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    private boolean isPrimary;

    private String imageKey; // S3 key (recommended)

    private String url; // optional (can be generated instead)

    @Column(unique = true)
    private String sourceIdentifier;

    private String sourceProvider;

    private String sourceTitle;

    private String creator;

    private String creatorUrl;

    private String license;

    private String licenseVersion;

    private String licenseUrl;

    private String sourcePageUrl;



    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_bien")
    @JsonIgnore
    private Bien bien;

    public void setBien(Bien bien){
        this.bien = bien;
    }
    public void setId(int id) {
        this.id = id;
    }

    public void setPrimary(boolean primary) {
        isPrimary = primary;
    }

    public void setImageKey(String imageKey) {
        this.imageKey = imageKey;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public Bien getBien() {
        return bien;
    }

    public String getUrl() {
        return url;
    }

    public String getImageKey() {
        return imageKey;
    }

    public void setSourceIdentifier(String sourceIdentifier) {
        this.sourceIdentifier = sourceIdentifier;
    }

    public void setSourceProvider(String sourceProvider) {
        this.sourceProvider = sourceProvider;
    }

    public void setSourceTitle(String sourceTitle) {
        this.sourceTitle = sourceTitle;
    }

    public void setCreator(String creator) {
        this.creator = creator;
    }

    public void setCreatorUrl(String creatorUrl) {
        this.creatorUrl = creatorUrl;
    }

    public void setLicense(String license) {
        this.license = license;
    }

    public void setLicenseVersion(String licenseVersion) {
        this.licenseVersion = licenseVersion;
    }

    public void setLicenseUrl(String licenseUrl) {
        this.licenseUrl = licenseUrl;
    }

    public void setSourcePageUrl(String sourcePageUrl) {
        this.sourcePageUrl = sourcePageUrl;
    }

    public boolean isPrimary() {
        return isPrimary;
    }

    public String getSourceIdentifier() {
        return sourceIdentifier;
    }

    public String getSourceProvider() {
        return sourceProvider;
    }

    public String getSourceTitle() {
        return sourceTitle;
    }

    public String getCreator() {
        return creator;
    }

    public String getCreatorUrl() {
        return creatorUrl;
    }

    public String getLicense() {
        return license;
    }

    public String getLicenseVersion() {
        return licenseVersion;
    }

    public String getLicenseUrl() {
        return licenseUrl;
    }

    public String getSourcePageUrl() {
        return sourcePageUrl;
    }

    public int getId() {
        return id;
    }
}
