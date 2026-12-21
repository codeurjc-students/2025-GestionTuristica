package com.urjc.plushotel.services;

import com.urjc.plushotel.dtos.internal.ReservationEmailDTO;
import com.urjc.plushotel.dtos.request.ReservationRequest;
import com.urjc.plushotel.dtos.response.HotelReservationsResponse;
import com.urjc.plushotel.dtos.response.ReservationDTO;
import com.urjc.plushotel.dtos.response.ReservedDatesDTO;
import com.urjc.plushotel.entities.*;
import com.urjc.plushotel.exceptions.InvalidReservationRangeException;
import com.urjc.plushotel.exceptions.ReservationNotFoundException;
import com.urjc.plushotel.repositories.ReservationRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final RoomService roomService;
    private final CustomUserDetailsService userDetailsService;
    private final PdfGenerationService pdfGenerationService;
    private final EmailService emailService;

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int PAGE_SIZE = 5;

    public ReservationService(ReservationRepository reservationRepository, RoomService roomService,
                              CustomUserDetailsService userDetailsService, PdfGenerationService pdfGenerationService,
                              EmailService emailService) {
        this.reservationRepository = reservationRepository;
        this.roomService = roomService;
        this.userDetailsService = userDetailsService;
        this.pdfGenerationService = pdfGenerationService;
        this.emailService = emailService;
    }

    public Page<ReservationDTO> getReservations(ReservationFilter filter, int page) {
        Page<Reservation> reservations;
        if (filter == ReservationFilter.CANCELLED) {
            reservations = reservationRepository.findByStatus(ReservationStatus.CANCELLED,
                    Pageable.ofSize(PAGE_SIZE).withPage(page));
        } else {
            reservations = reservationRepository.findByStatusNot(ReservationStatus.CANCELLED,
                    Pageable.ofSize(PAGE_SIZE).withPage(page));
        }
        return reservations.map(this::convertToDTO);

    }

    public List<ReservedDatesDTO> getReservedDatesByRoomId(Long roomId) {
        return reservationRepository.findReservedDatesByRoomId(roomId);
    }

    public ReservationDTO getReservationByIdentifier(String reservationIdentifier) {
        Reservation reservation = reservationRepository.findByReservationIdentifier(reservationIdentifier).orElseThrow(
                () -> new RuntimeException("Reservation doesn't exist")
        );

        return convertToDTO(reservation);
    }

    private String generateReservationCode() {
        return "RSV-" + Long.toString(RANDOM.nextLong() & Long.MAX_VALUE, 36).toUpperCase();
    }

    public ReservationDTO reserveRoom(Long roomId, ReservationRequest request, Authentication authentication) {
        List<ReservedDatesDTO> reservedDates = getReservedDatesByRoomId(roomId);
        for (ReservedDatesDTO reservedRange : reservedDates) {
            if (request.getStartDate().isBefore(reservedRange.getEndDate()) &&
                    request.getEndDate().isAfter(reservedRange.getStartDate())) {
                throw new InvalidReservationRangeException("The selected range includes already reserved dates");
            }
        }
        User user = userDetailsService.loadUserByUsername(authentication.getName());
        Room room = roomService.getRoomEntityById(roomId);
        long days = request.getStartDate().until(request.getEndDate(), ChronoUnit.DAYS);
        BigDecimal reservationPrice = room.getPrice().multiply(BigDecimal.valueOf(days));
        Reservation reservation = new Reservation
                (
                        generateReservationCode(),
                        room,
                        user,
                        reservationPrice,
                        request.getStartDate(),
                        request.getEndDate()
                );

        emailService.sendReservationConfirmation(convertToEmailDTO(reservation));

        return convertToDTO(reservationRepository.save(reservation));
    }

    public ReservationDTO updateReservation(String reservationIdentifier, ReservationRequest request) {
        Reservation reservationToUpdate = reservationRepository.findByReservationIdentifier(reservationIdentifier)
                .orElseThrow(
                        () -> new ReservationNotFoundException("There's no reservation with such reservation " +
                                "identifier")
                );
        reservationToUpdate.setStartDate(request.getStartDate());
        reservationToUpdate.setEndDate(request.getEndDate());
        long days = request.getStartDate().until(request.getEndDate(), ChronoUnit.DAYS);
        BigDecimal reservationNewPrice = reservationToUpdate.getRoom().getPrice().multiply(BigDecimal.valueOf(days));
        reservationToUpdate.setPrice(reservationNewPrice);
        reservationRepository.save(reservationToUpdate);

        emailService.sendModificationConfirmation(convertToEmailDTO(reservationToUpdate));

        return convertToDTO(reservationToUpdate);
    }

    public void cancelReservation(String reservationIdentifier) {
        Reservation reservation = reservationRepository.findByReservationIdentifier(reservationIdentifier).orElseThrow(
                () -> new ReservationNotFoundException("This reservation identifier doesn't correspond to any " +
                        "reservation")
        );

        reservation.setStatus(ReservationStatus.CANCELLED);

        emailService.sendCancellationConfirmation(convertToEmailDTO(reservation));

        reservationRepository.save(reservation);
    }

    public Page<ReservationDTO> getReservationsByUser(Long userId, ReservationFilter filter, int page) {
        Page<Reservation> userReservations;
        if (filter == ReservationFilter.CANCELLED) {
            userReservations = reservationRepository.findByUserIdAndStatus(userId, ReservationStatus.CANCELLED,
                    Pageable.ofSize(PAGE_SIZE).withPage(page));
        } else {
            userReservations = reservationRepository.findByUserIdAndStatusNot(userId, ReservationStatus.CANCELLED,
                    Pageable.ofSize(PAGE_SIZE).withPage(page));
        }
        return userReservations.map(this::convertToDTO);
    }

    public Reservation getReservationEntityByIdentifier(String reservationIdentifier) {
        return reservationRepository.findByReservationIdentifier(reservationIdentifier).orElseThrow(
                () -> new ReservationNotFoundException("This reservation doesn't exist")
        );
    }

    public void updateRequestedModificationState(Long reservationId, ReservationStatus status) {
        Reservation reservation = reservationRepository.findById(reservationId).orElseThrow(
                () -> new ReservationNotFoundException("Reservation with id " + reservationId + " could not be found")
        );

        reservation.setStatus(status);
        reservationRepository.save(reservation);
    }

    public void updateReviewed(String reservationIdentifier, boolean reviewed) {
        Reservation reservation = getReservationEntityByIdentifier(reservationIdentifier);
        reservation.setReviewed(reviewed);
        reservationRepository.save(reservation);
    }

    public void generatePdf(String reservationIdentifier, HttpServletResponse response) throws IOException {
        Reservation reservation = reservationRepository.findByReservationIdentifier(reservationIdentifier).orElseThrow(
                () -> new ReservationNotFoundException("This reservation doesn't exist")
        );

        pdfGenerationService.generateReservationPdf(reservation, response.getOutputStream());
    }

    public List<HotelReservationsResponse> getMostReservedHotels() {

        return reservationRepository.findMostReservedHotels();
    }

    private ReservationDTO convertToDTO(Reservation reservation) {
        return new ReservationDTO(
                reservation.getId(),
                reservation.getReservationIdentifier(),
                reservation.getRoom().getHotel().getName(),
                reservation.getRoom().getId(),
                reservation.getRoom().getName(),
                reservation.getUser().getEmail(),
                reservation.getStartDate(),
                reservation.getEndDate(),
                reservation.getStatus(),
                reservation.isReviewed(),
                reservation.getPrice(),
                reservation.getCreatedAt()
        );
    }

    private ReservationEmailDTO convertToEmailDTO(Reservation reservation) {
        return new ReservationEmailDTO(
                reservation.getUser().getEmail(),
                reservation.getUser().getName(),
                reservation.getReservationIdentifier(),
                reservation.getRoom().getHotel().getName()
        );
    }
}
