package com.parkease.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class SlotCreateUpdateRequest {

    @NotBlank(message = "Slot number is required")
    private String slotNumber;

    @NotBlank(message = "Vehicle type is required")
    private String vehicleType;

    @NotNull(message = "Price per hour is required")
    @DecimalMin(value = "1.0", message = "Price must be at least 1.00")
    private BigDecimal pricePerHour;

    private Boolean active = true;

    public SlotCreateUpdateRequest() {
    }

    public SlotCreateUpdateRequest(String slotNumber, String vehicleType, BigDecimal pricePerHour, Boolean active) {
        this.slotNumber = slotNumber;
        this.vehicleType = vehicleType;
        this.pricePerHour = pricePerHour;
        this.active = active != null ? active : true;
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
}
