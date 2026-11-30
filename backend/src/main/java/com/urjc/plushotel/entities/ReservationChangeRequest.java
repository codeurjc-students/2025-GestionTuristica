package com.urjc.plushotel.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReservationChangeRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reservation_id", nullable = false)
    private Reservation reservation;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private RequestType type;
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;
    private LocalDate requestedStartDate;
    private LocalDate requestedEndDate;
    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public ReservationChangeRequest(Reservation reservation, User user, RequestType type) {
        this.reservation = reservation;
        this.user = user;
        this.type = type;
    }

    public ReservationChangeRequest(Reservation reservation, User user, RequestType type,
                                    LocalDate requestedStartDate, LocalDate requestedEndDate) {
        this.reservation = reservation;
        this.user = user;
        this.type = type;
        this.requestedStartDate = requestedStartDate;
        this.requestedEndDate = requestedEndDate;
    }
}
