package com.parkease.config;

import com.parkease.entity.*;
import com.parkease.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final ParkingLocationRepository locationRepository;
    private final ParkingSlotRepository slotRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           VehicleRepository vehicleRepository,
                           ParkingLocationRepository locationRepository,
                           ParkingSlotRepository slotRepository,
                           ReviewRepository reviewRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.locationRepository = locationRepository;
        this.slotRepository = slotRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Seed Admin User
        User admin = userRepository.findByEmail("admin@parkease.com").orElse(null);
        if (admin == null) {
            admin = new User(
                    "System Administrator",
                    "admin@parkease.com",
                    "+91 98765 00001",
                    passwordEncoder.encode("Admin@123"),
                    Role.ROLE_ADMIN
            );
            userRepository.save(admin);
        } else {
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setActive(true);
            userRepository.save(admin);
        }

        // 2. Seed Customer User
        User customer = userRepository.findByEmail("john.doe@example.com").orElse(null);
        if (customer == null) {
            customer = new User(
                    "John Doe",
                    "john.doe@example.com",
                    "+91 98765 00002",
                    passwordEncoder.encode("Customer@123"),
                    Role.ROLE_CUSTOMER
            );
            customer = userRepository.save(customer);

            Vehicle v1 = new Vehicle(customer, "KA-01-AB-1234", "CAR");
            Vehicle v2 = new Vehicle(customer, "KA-01-EV-5678", "ELECTRIC");
            vehicleRepository.saveAll(Arrays.asList(v1, v2));
        } else {
            customer.setPassword(passwordEncoder.encode("Customer@123"));
            customer.setActive(true);
            userRepository.save(customer);
        }

        // 3. Seed Operator User
        User operator = userRepository.findByEmail("operator@parkease.com").orElse(null);
        if (operator == null) {
            operator = new User(
                    "Parking Operator",
                    "operator@parkease.com",
                    "+91 98765 00003",
                    passwordEncoder.encode("Operator@123"),
                    Role.ROLE_OPERATOR
            );
            userRepository.save(operator);
        } else {
            operator.setPassword(passwordEncoder.encode("Operator@123"));
            operator.setActive(true);
            userRepository.save(operator);
        }

        // 4. Seed 20+ Parking Locations across 16 Indian Cities if count < 20
        if (locationRepository.count() < 20) {
            seed20MultiCityFacilities(customer);
        }
    }

    private void seed20MultiCityFacilities(User sampleUser) {
        // ==========================================
        // BENGALURU (5 Facilities)
        // ==========================================
        addFacilityWithSlots(
                "Metro Center Parking Plaza",
                "100 Downtown Boulevard, Central Business District",
                "Bengaluru",
                "Prime multi-level secure parking facility adjacent to Central Metro Station. Features 24/7 surveillance, EV fast chargers, and covered bays.",
                "+91 80 2234 5671",
                "CCTV, 24/7 Security, Covered Roof, EV Fast Charging, Elevators",
                12.9716, 77.5946,
                "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800",
                "24 Hours (Mon-Sun)",
                40, 50, 60, 20
        );

        addFacilityWithSlots(
                "Orion Mall Parking",
                "Brigade Gateway, 26/1 Dr Rajkumar Rd, Malleshwaram",
                "Bengaluru",
                "Ultra-modern multi-tier underground shopping complex parking with automated guidance display and EV chargers.",
                "+91 80 4344 5500",
                "CCTV, Covered Parking, EV Fast Charging, Valet Assistance, Wheelchair Access",
                13.0112, 77.5550,
                "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800",
                "09:00 AM - 11:30 PM",
                50, 60, 75, 25
        );

        addFacilityWithSlots(
                "Electronic City Tech Park Parking",
                "45 Electronic City Phase 1, Near Infosys Gate 2",
                "Bengaluru",
                "Dedicated IT corridor automated tech hub parking with license plate recognition and high-speed EV stations.",
                "+91 80 6688 2211",
                "CCTV, EV Charging, Covered Roof, Security Guards, Automated Boom Barriers",
                12.8399, 77.6770,
                "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800",
                "24 Hours (Mon-Sun)",
                45, 55, 70, 20
        );

        addFacilityWithSlots(
                "Majestic Bus Stand Parking",
                "Kempegowda Bus Station Complex, Majestic",
                "Bengaluru",
                "Centrally situated transit parking deck directly connecting city buses, inter-state terminals, and Metro interchange.",
                "+91 80 2287 0011",
                "CCTV, 24/7 Security, Covered Parking, Restrooms, Luggage Assistance",
                12.9767, 77.5713,
                "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
                "24 Hours (Mon-Sun)",
                30, 40, 50, 15
        );

        addFacilityWithSlots(
                "Kempegowda Airport Parking",
                "Airport Terminal Rd, Devanahalli",
                "Bengaluru",
                "Spacious airport long-stay and short-stay parking bays with shuttle services, EV charging docks, and terminal trolleys.",
                "+91 80 6678 2424",
                "CCTV, 24/7 Security, EV Fast Charging, Shuttle Transit, Covered Roof",
                13.1986, 77.7066,
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
                "24 Hours (Mon-Sun)",
                60, 70, 90, 30
        );

        // ==========================================
        // CHENNAI (5 Facilities)
        // ==========================================
        addFacilityWithSlots(
                "Chennai Airport Parking",
                "GST Rd, Meenambakkam",
                "Chennai",
                "Multi-level automated car park (MLCP) directly connected to domestic and international departure concourses.",
                "+91 44 2256 0551",
                "CCTV, 24/7 Security, Covered Parking, EV Fast Charging, Elevators",
                12.9941, 80.1709,
                "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800",
                "24 Hours (Mon-Sun)",
                60, 70, 80, 25
        );

        addFacilityWithSlots(
                "T Nagar Shopping Parking",
                "Thyagaraya Road, Pondy Bazaar, T. Nagar",
                "Chennai",
                "Smart pedestrianized retail zone multi-level parking facility with automated bay allocation and EV plugs.",
                "+91 44 2815 1122",
                "CCTV, 24/7 Security, Covered Roof, EV Charging, Smart Guidance",
                13.0418, 80.2341,
                "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800",
                "08:00 AM - 11:00 PM",
                40, 50, 60, 20
        );

        addFacilityWithSlots(
                "Marina Beach Parking",
                "Kamarajar Salai, Triplicane",
                "Chennai",
                "Open and covered beach promenade parking deck with direct access to Marina shoreline and lighthouse walkways.",
                "+91 44 2844 7788",
                "CCTV, 24/7 Security, Security Guard, Open & Covered, Food Stalls Nearby",
                13.0500, 80.2824,
                "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800",
                "06:00 AM - 11:00 PM",
                30, 40, 50, 15
        );

        addFacilityWithSlots(
                "Phoenix Marketcity Parking",
                "142 Velachery Main Rd, Indira Gandhi Nagar, Velachery",
                "Chennai",
                "Massive 5-level premier shopping destination parking structure with valet services, car spa, and EV charging points.",
                "+91 44 6134 3000",
                "CCTV, Covered Parking, EV Fast Charging, Car Wash, Valet Assistance",
                12.9915, 80.2170,
                "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
                "10:00 AM - 11:30 PM",
                50, 60, 70, 20
        );

        addFacilityWithSlots(
                "Chennai Central Railway Parking",
                "Kannappar Thidal, Periyamet",
                "Chennai",
                "Transit-oriented passenger parking facility adjacent to Dr. M.G.R. Chennai Central Railway Terminus and Metro.",
                "+91 44 2535 3322",
                "CCTV, 24/7 Security, Covered Bays, Luggage Carts, Automated Ticketing",
                13.0827, 80.2754,
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
                "24 Hours (Mon-Sun)",
                35, 45, 55, 15
        );

        // ==========================================
        // HYDERABAD (5 Facilities)
        // ==========================================
        addFacilityWithSlots(
                "HITEC City Parking",
                "Hitech City Main Rd, Madhapur",
                "Hyderabad",
                "Prime corporate corridor parking deck serving Cyber Towers, Mindspace, and surrounding multinational IT offices.",
                "+91 40 2311 0001",
                "CCTV, 24/7 Security, EV Fast Charging, Covered Roof, RFID Entry",
                17.4474, 78.3762,
                "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800",
                "24 Hours (Mon-Sun)",
                45, 55, 65, 20
        );

        addFacilityWithSlots(
                "GVK One Mall Parking",
                "Road No 1, Banjara Hills",
                "Hyderabad",
                "Luxury retail mall underground multi-level parking with premium bays, valet staff, and 50kW DC fast charging.",
                "+91 40 6749 7666",
                "CCTV, Covered Roof, Valet Assistance, EV Fast Charging, Car Wash",
                17.4194, 78.4485,
                "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800",
                "10:00 AM - 11:00 PM",
                55, 65, 80, 25
        );

        addFacilityWithSlots(
                "Hyderabad Airport Parking",
                "Rajiv Gandhi International Airport, Shamshabad",
                "Hyderabad",
                "Aerodrome parking complex with dedicated zones for express pick-up, short-term, and multi-day long-term flyers.",
                "+91 40 6654 6370",
                "CCTV, 24/7 Security, EV Charging, Shuttle Service, Covered Bays",
                17.2403, 78.4294,
                "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800",
                "24 Hours (Mon-Sun)",
                65, 75, 90, 30
        );

        addFacilityWithSlots(
                "Secunderabad Railway Parking",
                "Station Rd, Regimental Bazaar, Shivaji Nagar",
                "Hyderabad",
                "Railway commuter parking plaza with round-the-clock guards, CCTV monitoring, and direct platform access ramps.",
                "+91 40 2780 1122",
                "CCTV, 24/7 Security, Covered Parking, Automated Barrier, 2-Wheeler Bays",
                17.4344, 78.5017,
                "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
                "24 Hours (Mon-Sun)",
                30, 40, 50, 15
        );

        addFacilityWithSlots(
                "Inorbit Mall Parking",
                "Inorbit Mall Rd, Vittal Rao Nagar, Madhapur",
                "Hyderabad",
                "Lakeside shopping and entertainment multi-tier parking with dedicated EV charging stalls and smart bay indicators.",
                "+91 40 4488 0000",
                "CCTV, Covered Bays, EV Charging, Wheelchair Access, Valet",
                17.4358, 78.3888,
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
                "10:00 AM - 11:30 PM",
                50, 60, 75, 20
        );

        // ==========================================
        // MUMBAI (5 Facilities)
        // ==========================================
        addFacilityWithSlots(
                "Phoenix Palladium Parking",
                "462 Senapati Bapat Marg, Lower Parel",
                "Mumbai",
                "High-end luxury shopping and financial center parking structure with multi-level automated guidance and EV superchargers.",
                "+91 22 4333 9994",
                "CCTV, Covered Roof, Valet Assistance, EV Fast Charging, Security Guards",
                18.9953, 72.8242,
                "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800",
                "09:30 AM - 11:30 PM",
                70, 85, 100, 30
        );

        addFacilityWithSlots(
                "Mumbai Airport Parking",
                "Terminal 2, Chhatrapati Shivaji Maharaj International Airport, Andheri East",
                "Mumbai",
                "State-of-the-art international terminal MLCP with direct sky-bridge connection, fast-track EV bays, and valet.",
                "+91 22 6685 1010",
                "CCTV, 24/7 Security, Covered Roof, EV Fast Charging, Elevators",
                19.0896, 72.8656,
                "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800",
                "24 Hours (Mon-Sun)",
                75, 90, 110, 35
        );

        addFacilityWithSlots(
                "Bandra Station Parking",
                "Station Rd, Bandra West",
                "Mumbai",
                "Crucial suburban rail node parking facility connecting Western line commuters and Bandra commercial avenues.",
                "+91 22 2640 5544",
                "CCTV, 24/7 Security, Covered Bays, Automated Barriers, Restrooms",
                19.0544, 72.8402,
                "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800",
                "24 Hours (Mon-Sun)",
                40, 50, 65, 20
        );

        addFacilityWithSlots(
                "Marine Drive Parking",
                "Netaji Subhash Chandra Bose Rd, Churchgate",
                "Mumbai",
                "Iconic South Mumbai promenade parking deck offering proximity to Nariman Point commercial towers and coastal dining.",
                "+91 22 2282 3344",
                "CCTV, Security Guard, Covered Parking, Valet Assistance",
                18.9432, 72.8230,
                "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
                "24 Hours (Mon-Sun)",
                60, 75, 90, 30
        );

        addFacilityWithSlots(
                "R City Mall Parking",
                "LBS Marg, Amrut Nagar, Ghatkopar West",
                "Mumbai",
                "Sprawling eastern suburb retail destination underground parking with 1,200+ capacity, EV points, and car care services.",
                "+91 22 6775 5833",
                "CCTV, Covered Roof, EV Charging, Car Spa, Wheelchair Friendly",
                19.0998, 72.9163,
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
                "10:00 AM - 11:00 PM",
                45, 55, 70, 20
        );

        // ==========================================
        // ADDITIONAL MAJOR INDIAN CITIES (Delhi, Pune, Kolkata, Kochi, Coimbatore, etc.)
        // ==========================================
        addFacilityWithSlots(
                "Connaught Place Central Parking",
                "Radial Road 1, Inner Circle, Connaught Place",
                "Delhi",
                "Flagship underground circular parking network beneath the heart of Central Delhi with fast EV stations.",
                "+91 11 2334 0011",
                "CCTV, 24/7 Security, Covered Roof, EV Fast Charging, Elevators",
                28.6304, 77.2177,
                "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800",
                "24 Hours (Mon-Sun)",
                50, 65, 80, 25
        );

        addFacilityWithSlots(
                "FC Road Smart Parking",
                "Fergusson College Road, Shivajinagar",
                "Pune",
                "Smart multi-level car park located in Pune's busiest youth and shopping quarter with boom barriers.",
                "+91 20 2553 1199",
                "CCTV, Automated Guidance, EV Charging, Security Guards",
                18.5284, 73.8423,
                "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800",
                "08:00 AM - 11:30 PM",
                35, 45, 60, 15
        );

        addFacilityWithSlots(
                "Park Street Transit Parking",
                "Mother Teresa Sarani, Park Street",
                "Kolkata",
                "Central heritage corridor structured parking deck adjacent to fine dining and metro connectivity.",
                "+91 33 2229 0088",
                "CCTV, Covered Bays, 24/7 Security, Restrooms",
                22.5535, 88.3518,
                "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800",
                "24 Hours (Mon-Sun)",
                40, 50, 65, 20
        );

        addFacilityWithSlots(
                "Lulu Mall Express Parking",
                "34/1000, Old NH 47, Edappally",
                "Kochi",
                "Multi-tiered hyper-scale mall parking structure with direct sky-bridge to Kochi Metro station.",
                "+91 484 272 7777",
                "CCTV, Covered Roof, EV Fast Charging, Valet Assistance",
                10.0284, 76.3079,
                "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
                "09:00 AM - 11:00 PM",
                40, 50, 65, 15
        );

        addFacilityWithSlots(
                "Brookefields Mall Parking",
                "67-71 Dr Krishnasamy Mudaliar Rd, Brookefields",
                "Coimbatore",
                "Premier central textile city shopping hub multi-level parking with dedicated EV charging stalls.",
                "+91 422 225 5555",
                "CCTV, Covered Roof, EV Charging, Automated Barriers",
                11.0089, 76.9558,
                "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
                "10:00 AM - 11:00 PM",
                30, 40, 50, 15
        );

        addFacilityWithSlots(
                "Periyar Bus Stand Transit Deck",
                "West Veli Street, Periyar",
                "Madurai",
                "High-capacity multi-level vehicle parking facility serving temple pilgrims and transit commuters.",
                "+91 452 234 8811",
                "CCTV, 24/7 Security, Covered Parking, Luggage Carts",
                9.9175, 78.1147,
                "https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800",
                "24 Hours (Mon-Sun)",
                25, 35, 45, 10
        );

        addFacilityWithSlots(
                "One Horizon Commercial Parking",
                "Golf Course Road, Sector 43",
                "Gurugram",
                "Corporate enterprise executive parking facility with dedicated EV fleet bays and automated RFID entry.",
                "+91 124 456 7890",
                "CCTV, Covered Roof, EV Fast Charging, Valet Staff, 24/7 Security",
                28.4722, 77.0945,
                "https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800",
                "24 Hours (Mon-Sun)",
                60, 75, 90, 25
        );
    }

    private void addFacilityWithSlots(String name, String address, String city, String desc,
                                      String contact, String facilities, Double lat, Double lng,
                                      String img, String hours,
                                      int carPrice, int suvPrice, int evPrice, int bikePrice) {
        // Avoid duplicate by name
        if (locationRepository.searchLocations(city, name).stream().anyMatch(l -> l.getName().equalsIgnoreCase(name))) {
            return;
        }

        ParkingLocation loc = new ParkingLocation(name, address, city, desc, contact, facilities, lat, lng, img, hours);
        loc = locationRepository.save(loc);

        // Generate slots A1-A12 for this facility
        slotRepository.save(new ParkingSlot(loc, "A-01", "CAR", BigDecimal.valueOf(carPrice)));
        slotRepository.save(new ParkingSlot(loc, "A-02", "CAR", BigDecimal.valueOf(carPrice)));
        slotRepository.save(new ParkingSlot(loc, "A-03", "CAR", BigDecimal.valueOf(carPrice)));
        slotRepository.save(new ParkingSlot(loc, "A-04", "CAR", BigDecimal.valueOf(carPrice)));
        slotRepository.save(new ParkingSlot(loc, "B-01", "SUV", BigDecimal.valueOf(suvPrice)));
        slotRepository.save(new ParkingSlot(loc, "B-02", "SUV", BigDecimal.valueOf(suvPrice)));
        slotRepository.save(new ParkingSlot(loc, "E-01", "ELECTRIC", BigDecimal.valueOf(evPrice)));
        slotRepository.save(new ParkingSlot(loc, "E-02", "ELECTRIC", BigDecimal.valueOf(evPrice)));
        slotRepository.save(new ParkingSlot(loc, "M-01", "MOTORCYCLE", BigDecimal.valueOf(bikePrice)));
        slotRepository.save(new ParkingSlot(loc, "M-02", "MOTORCYCLE", BigDecimal.valueOf(bikePrice)));

        // Add sample verified review
        Review r = new Review(loc, null, 5, "Excellent location, clean bays and seamless entry with QR code!", "Verified Commuter");
        reviewRepository.save(r);
    }
}
