package com.parkease.controller;

import com.parkease.dto.ApiResponse;
import com.parkease.dto.ReviewDto;
import com.parkease.entity.ParkingLocation;
import com.parkease.entity.Review;
import com.parkease.entity.User;
import com.parkease.exception.ResourceNotFoundException;
import com.parkease.repository.ParkingLocationRepository;
import com.parkease.repository.ReviewRepository;
import com.parkease.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/locations/{locationId}/reviews")
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final ParkingLocationRepository locationRepository;
    private final UserRepository userRepository;

    public ReviewController(ReviewRepository reviewRepository,
                            ParkingLocationRepository locationRepository,
                            UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.locationRepository = locationRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<ReviewDto>> getReviews(@PathVariable Long locationId) {
        List<ReviewDto> list = reviewRepository.findByLocationIdOrderByCreatedAtDesc(locationId).stream()
                .map(r -> new ReviewDto(
                        r.getId(),
                        locationId,
                        r.getUser() != null ? r.getUser().getId() : null,
                        r.getUserName(),
                        r.getRating(),
                        r.getComment(),
                        r.getCreatedAt()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @PostMapping
    public ResponseEntity<ApiResponse> addReview(
            @PathVariable Long locationId,
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody ReviewDto request) {

        if (request.getRating() == null || request.getRating() < 1 || request.getRating() > 5) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Rating must be between 1 and 5 stars."));
        }

        ParkingLocation location = locationRepository.findById(locationId)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found with id: " + locationId));

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Review review = new Review(
                location,
                user,
                request.getRating(),
                request.getComment(),
                user.getFullName() != null ? user.getFullName() : user.getEmail()
        );
        reviewRepository.save(review);

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Review submitted successfully!"));
    }
}
