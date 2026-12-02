package com.parkease.repository;

import com.parkease.entity.ParkingLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ParkingLocationRepository extends JpaRepository<ParkingLocation, Long> {

    List<ParkingLocation> findByActiveTrue();

    @Query("SELECT l FROM ParkingLocation l WHERE l.active = true " +
           "AND (:city IS NULL OR LOWER(l.city) LIKE LOWER(CONCAT('%', :city, '%'))) " +
           "AND (:search IS NULL OR LOWER(l.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(l.address) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<ParkingLocation> searchLocations(@Param("city") String city, @Param("search") String search);

    long countByActiveTrue();
}
