package com.parkease.dto;

import java.math.BigDecimal;

public class ParkingSlotDto {

    private Long id;
    private Long locationId;
    private String locationName;
    private String slotNumber;
    private String vehicleType;
    private BigDecimal pricePerHour;
    private Boolean active;
    private Boolean isAvailable;

    public ParkingSlotDto() {
    }

    public ParkingSlotDto(Long id, Long locationId, String locationName, String slotNumber, String vehicleType, BigDecimal pricePerHour, Boolean active, Boolean isAvailable) {
        this.id = id;
        this.locationId = locationId;
        this.locationName = locationName;
        this.slotNumber = slotNumber;
        this.vehicleType = vehicleType;
        this.pricePerHour = pricePerHour;
        this.active = active;
        this.isAvailable = isAvailable;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getLocationId() {
        return locationId;
    }

    public void setLocationId(Long locationId) {
        this.locationId = locationId;
    }

    public String getLocationName() {
        return locationName;
    }

    public void setLocationName(String locationName) {
        this.locationName = locationName;
    }

    public String getSlotNumber() {
        return slotNumber;
    }

    public void setSlotNumber(String slotNumber) {
        this.slotNumber = slotNumber;
    }

    public String getVehicleType() {
        return vehicleType;
    }

    public void setVehicleType(String vehicleType) {
        this.vehicleType = vehicleType;
    }

    public BigDecimal getPricePerHour() {
        return pricePerHour;
    }

    public void setPricePerHour(BigDecimal pricePerHour) {
        this.pricePerHour = pricePerHour;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Boolean getIsAvailable() {
        return isAvailable;
    }

    public void setIsAvailable(Boolean available) {
        isAvailable = available;
    }
}
