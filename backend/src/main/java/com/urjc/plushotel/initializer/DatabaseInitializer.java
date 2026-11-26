package com.urjc.plushotel.initializer;

import com.urjc.plushotel.entities.*;
import com.urjc.plushotel.initializer.data.ReservationsData;
import com.urjc.plushotel.initializer.data.RoomsData;
import com.urjc.plushotel.initializer.data.UsersData;
import com.urjc.plushotel.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;

@Component
@RequiredArgsConstructor
@Profile("!test")
public class DatabaseInitializer implements CommandLineRunner {

    private final HotelRepository hotelRepository;
    private final UserRepository userRepository;
    private final ReservationRepository reservationRepository;
    private final ReviewRepository reviewRepository;
    private final ReservationChangeRequestRepository reservationChangeRequestRepository;
    private final PasswordEncoder passwordEncoder;
    private final ImagesDatabaseInitializer imagesDatabaseInitializer;

    @Value("${demo.users.admin-password}")
    private String adminPassword;

    @Value("${demo.users.user-email-password}")
    private String userWithEmailPassword;

    @Value("${demo.users.user1-password}")
    private String user1Password;

    @Value("${demo.users.user2-password}")
    private String user2Password;

    private static final String COUNTRY_SPAIN = "España";

    @Override
    public void run(String... args) {
        if (hotelRepository.count() == 0) {

            RoomsData roomsData = initializeHotels();

            UsersData usersData = initializeUsers();

            ReservationsData reservationsData = initializeReservations(roomsData, usersData);

            initializeReservationChangeRequests(reservationsData, usersData);

            initializeReviews(usersData, reservationsData);

            imagesDatabaseInitializer.insertImages(roomsData);
        }
    }

    private void initializeReservationChangeRequests(ReservationsData reservationsData, UsersData usersData) {

        ReservationChangeRequest request1 =
                new ReservationChangeRequest(reservationsData.reservation1(), usersData.userWithEmail(),
                        RequestType.CANCELLATION);

        ReservationChangeRequest request2 =
                new ReservationChangeRequest(reservationsData.reservation5(), usersData.userWithEmail(),
                        RequestType.MODIFICATION, LocalDate.parse("2026-11-18"), LocalDate.parse("2026-12-08"));

        ReservationChangeRequest request3 =
                new ReservationChangeRequest(reservationsData.reservation2(), usersData.userWithEmail(),
                        RequestType.CANCELLATION);
        request3.setStatus(RequestStatus.APPROVED);

        ReservationChangeRequest request4 =
                new ReservationChangeRequest(reservationsData.reservation3(), usersData.userWithEmail(),
                        RequestType.MODIFICATION, LocalDate.parse("2026-10-16"), LocalDate.parse("2026-10-29"));
        request4.setStatus(RequestStatus.APPROVED);

        ReservationChangeRequest request5 =
                new ReservationChangeRequest(reservationsData.reservation3(), usersData.userWithEmail(),
                        RequestType.MODIFICATION, LocalDate.parse("2026-11-16"), LocalDate.parse("2026-11-29"));
        request5.setStatus(RequestStatus.REJECTED);

        reservationChangeRequestRepository.save(request1);
        reservationChangeRequestRepository.save(request2);
        reservationChangeRequestRepository.save(request3);
        reservationChangeRequestRepository.save(request4);
        reservationChangeRequestRepository.save(request5);
    }

    private void initializeReviews(UsersData usersData, ReservationsData reservationsData) {
        Review rev1 = new Review(
                usersData.user1(),
                reservationsData.reservation1(),
                "Muy buen servicio. Recomendado",
                4.5,
                LocalDateTime.parse("2026-03-06T14:16:25")
        );

        reviewRepository.save(rev1);
    }

    private ReservationsData initializeReservations(RoomsData roomsData, UsersData usersData) {
        Reservation res1 = new Reservation(
                "RSV-12L125H7BF1E",
                roomsData.lasFuentesBasicRoom(),
                usersData.user1(),
                BigDecimal.valueOf(90),
                true,
                LocalDateTime.parse("2026-02-28T10:37:31"),
                LocalDate.parse("2026-03-02"),
                LocalDate.parse("2026-03-05"),
                ReservationStatus.CANCELLATION_REQUESTED
        );

        Reservation res2 = new Reservation(
                "RSV-K176J49N2N1N2",
                roomsData.lasFuentesPremiumRoom(),
                usersData.user1(),
                BigDecimal.valueOf(350),
                false,
                LocalDateTime.parse("2026-01-26T11:45:37"),
                LocalDate.parse("2026-02-21"),
                LocalDate.parse("2026-02-28"),
                ReservationStatus.CANCELLED
        );

        Reservation res3 = new Reservation(
                "RSV-F91N29N1M29J5",
                roomsData.solPremiumRoom(),
                usersData.user2(),
                BigDecimal.valueOf(520),
                false,
                LocalDateTime.parse("2026-05-26T16:32:15"),
                LocalDate.parse("2026-10-16"),
                LocalDate.parse("2026-10-29"),
                ReservationStatus.ACTIVE
        );

        Reservation res4 = new Reservation(
                "RSV-T91N2M4K5M1U2",
                roomsData.cordobaCenterBasicRoom(),
                usersData.userWithEmail(),
                BigDecimal.valueOf(225),
                false,
                LocalDateTime.parse("2026-07-06T21:24:54"),
                LocalDate.parse("2027-01-15"),
                LocalDate.parse("2027-01-24"),
                ReservationStatus.ACTIVE
        );

        Reservation res5 = new Reservation(
                "RSV-W1TH4HYJ2K121",
                roomsData.cordobaCenterBasicRoom(),
                usersData.userWithEmail(),
                BigDecimal.valueOf(325),
                false,
                LocalDateTime.parse("2026-08-13T20:19:09"),
                LocalDate.parse("2027-11-19"),
                LocalDate.parse("2027-12-01"),
                ReservationStatus.MODIFICATION_REQUESTED
        );

        reservationRepository.save(res1);
        reservationRepository.save(res2);
        reservationRepository.save(res3);
        reservationRepository.save(res4);
        reservationRepository.save(res5);

        return new ReservationsData(
                res1,
                res2,
                res3,
                res4,
                res5
        );
    }

    private UsersData initializeUsers() {

        User userWithEmail = new User(
                "Pablo",
                "p.sanchezma.2020@alumnos.urjc.es",
                passwordEncoder.encode(userWithEmailPassword),
                Role.USER
        );

        User user1 = new User(
                "John",
                "john@email.com",
                passwordEncoder.encode(user1Password),
                Role.USER
        );

        User user2 = new User(
                "Juan",
                "juan@email.com",
                passwordEncoder.encode(user2Password),
                Role.USER
        );

        User userAdmin = new User(
                "Admin",
                "admin@email.com",
                passwordEncoder.encode(adminPassword),
                Role.ADMIN
        );

        user1 = userRepository.save(user1);

        user2 = userRepository.save(user2);

        userWithEmail = userRepository.save(userWithEmail);

        userRepository.save(userAdmin);

        return new UsersData(
                userWithEmail,
                user1,
                user2
        );
    }

    private RoomsData initializeHotels() {

        Hotel cordobaCenter = new Hotel(
                "Hotel Córdoba Center",
                "El Hotel Cordoba Center está situado en el bloque de oro de Córdoba, junto a la estación del AVE. " +
                        "Tiene una piscina de temporada en la 7.ª planta, con jacuzzi y vistas a la ciudad.",
                COUNTRY_SPAIN,
                "Córdoba",
                "Av. de la Libertad, 4, Noroeste, 14006 Córdoba",
                4,
                "hotel-cordoba-center",
                new ArrayList<>()
        );
        Hotel solPelicanosOcas = new Hotel(
                "SOL Pelícanos Ocas",
                "Descubrid, a solo 300 m de la playa de Levante, todo lo que siempre imaginasteis para hacer realidad" +
                        " vuestras mejores vacaciones under the SOL: piscinas increíbles, un delicioso bufet y " +
                        "habitaciones únicas para disfrutar en familia.",
                COUNTRY_SPAIN,
                "Benidorm",
                "C/ Gerona, 47 Benidorm",
                3,
                "sol-pelicanos-ocas",
                new ArrayList<>()
        );


        Hotel lasFuentes = new Hotel(
                "Gran Hotel Las Fuentes",
                "En frente del mar de Alcocéber se encuentra el hotel Gran Hotel Las Fuentes ****, un prestigioso " +
                        "hotel con una privilegiada ubicación a pie de playa y del paseo marítimo.",
                COUNTRY_SPAIN,
                "Alcocéber",
                "Avinguda de les Fonts, 26, 12579 Alcossebre, Castelló",
                4,
                "gran-hotel-las-fuentes",
                new ArrayList<>()
        );

        Room lasFuentesBasicRoom = new Room(
                "Habitación básica",
                "Habitación básica para una persona, incluye todas las comodidades básicas",
                BigDecimal.valueOf(30),
                lasFuentes
        );

        Room lasFuentesPremiumRoom = new Room(
                "Habitación prémium",
                "Habitación premium para hasta dos personas, incluye comodidades premium y acceso al spa y gimnasio",
                BigDecimal.valueOf(50),
                lasFuentes
        );

        Room cordobaCenterBasicRoom = new Room(
                "Habitación básica",
                "Habitación básica para una persona, incluye todas las comodidades básicas",
                BigDecimal.valueOf(25),
                cordobaCenter
        );

        Room solBasicRoom = new Room(
                "Habitación básica",
                "Encontrad en Benidorm un espacio acogedor para desconectar. Esta habitación con cama doble, balcón " +
                        "y vistas al patio interior de SOL Pelícanos Ocas os ofrece la comodidad que buscáis. " +
                        "Además, incluye un baño privado con bañera o ducha, ideal para relajaros tras un día " +
                        "divertido por la costa.",
                BigDecimal.valueOf(25),
                solPelicanosOcas
        );

        Room solPremiumRoom = new Room(
                "Habitación prémium",
                "La habitación, decorada con un estilo moderno y funcional, cuenta con todo lo necesario para " +
                        "disfrutar unas vacaciones en Benidorm. Un oasis de confort equipado con dos cómodas camas " +
                        "individuales, una terraza para disfrutar del sol y un baño completo. Además de los " +
                        "servicios XTRA, un equipamiento especial solo para vosotros.",
                BigDecimal.valueOf(40),
                solPelicanosOcas
        );

        lasFuentes.addRoom(lasFuentesBasicRoom);
        lasFuentes.addRoom(lasFuentesPremiumRoom);
        cordobaCenter.addRoom(cordobaCenterBasicRoom);
        solPelicanosOcas.addRoom(solBasicRoom);
        solPelicanosOcas.addRoom(solPremiumRoom);

        hotelRepository.save(cordobaCenter);

        hotelRepository.save(solPelicanosOcas);

        hotelRepository.save(lasFuentes);

        return new RoomsData(
                lasFuentesBasicRoom,
                lasFuentesPremiumRoom,
                cordobaCenterBasicRoom,
                solBasicRoom,
                solPremiumRoom
        );
    }
}
