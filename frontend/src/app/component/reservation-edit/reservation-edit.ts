import { ModificationRequestCreation, RequestService } from './../../services/request.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { ReservationRequest, Reservation, ReservationService, ReservedRange } from '../../services/reservation.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { Room } from '../../services/hotel.service';
import { AuthService } from '../../services/auth.service';
import { Datepicker } from '../datepicker/datepicker';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-reservation-edit',
  imports: [
    Datepicker
  ],
  templateUrl: './reservation-edit.html',
  styleUrl: './reservation-edit.scss'
})
export class ReservationEdit implements OnInit {
  @ViewChild(Datepicker) datepicker!: Datepicker;
  userAdmin!: boolean;
  reservationIdentifier!: string;
  reservation!: Reservation;
  roomId!: number;
  room!: Room;
  reservationStartDate?: Date;
  reservationEndDate?: Date;
  nights: number = 0;
  actualReservedRange!: ReservedRange;
  minDate = new Date();
  reservedDates: ReservedRange[] = [];
  priceDifference: number = 0;

  dateFilter = (date: Date | null): boolean => {
    if (!date) {
      return false;
    }

    const day = this.normalizeDate(date);

    const isReserved = this.reservedDates.some(range =>
      day >= range.startDate && day < range.endDate
    );

    return !isReserved;
  };

  constructor(
    private readonly route: ActivatedRoute,
    private readonly reservationService: ReservationService,
    private readonly router: Router,
    private readonly requestService: RequestService,
    private readonly roomService: RoomService,
    private readonly authService: AuthService,
    private readonly dialogService: DialogService
  ) { };

  ngOnInit(): void {
    this.userAdmin = this.authService.getRole() === 'ROLE_ADMIN';

    this.reservationIdentifier = this.route.snapshot.paramMap.get('reservationIdentifier') as string;

    this.reservationService.getReservationByIdentifier(this.reservationIdentifier).subscribe({
      next: (data) => {
        this.reservation = data;
        this.roomId = this.reservation.roomId;
        this.actualReservedRange = { startDate: this.normalizeDate(new Date(this.reservation.startDate)), endDate: this.normalizeDate(new Date(this.reservation.endDate)) }
        this.loadReservedDates();

        this.roomService.getRoomByRoomId(this.roomId).subscribe({
          next: (data) => {
            this.room = data;
          },
          error: () => this.router.navigate(['/error'])
        });
      },
      error: () => this.router.navigate(['/error'])
    });
  }

  loadReservedDates() {
    this.reservationService.getReservedDates(this.roomId).subscribe({
      next: (data) => {
        this.reservedDates = data.map(range => ({
          startDate: this.normalizeDate(new Date(range.startDate)),
          endDate: this.normalizeDate(new Date(range.endDate))
        })).filter(range => !this.sameRange(range, this.actualReservedRange));
      },
      error: () => this.router.navigate(['/error'])
    });
  }

  normalizeDate(date: Date): Date {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    return normalizedDate;
  }

  checkOverlapedDates(startDate: Date, endDate: Date): boolean {
    return this.reservedDates.some(range =>
      (startDate < range.endDate) && (endDate > range.startDate)
    );
  }

  dateToString(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  sameRange(range: ReservedRange, comparedRange: ReservedRange): boolean {
    return range.startDate.getTime() == comparedRange.startDate.getTime() && range.endDate.getTime() == comparedRange.endDate.getTime();
  }

  updateReservation() {
    if (this.reservationStartDate && this.reservationEndDate) {
      const newStartDate = this.dateToString(this.reservationStartDate);
      const newEndDate = this.dateToString(this.reservationEndDate);
      const reservationRequest = { startDate: newStartDate, endDate: newEndDate } as Partial<ReservationRequest>;
      this.reservationService.updateReservation(this.reservation.reservationIdentifier, reservationRequest).subscribe({
        next: () => void this.router.navigate(['/']),
        error: () => this.router.navigate(['/error'])
      })
    }
  }

  requestModification() {
    if (this.reservationStartDate && this.reservationEndDate) {
      const newStartDate = this.dateToString(this.reservationStartDate);
      const newEndDate = this.dateToString(this.reservationEndDate);
      const userEmail = this.reservation.userEmail;
      const reservationIdentifier = this.reservation.reservationIdentifier;
      const modificationRequest: ModificationRequestCreation = {
        type: 'MODIFICATION',
        requestedStartDate: newStartDate,
        requestedEndDate: newEndDate,
        userEmail: userEmail,
        reservationIdentifier: reservationIdentifier
      };
      this.requestService.createRequest(modificationRequest).subscribe({
        next: () => void this.router.navigate(['/']),
        error: () => this.router.navigate(['/error'])
      })
    }
  }

  onDatesSelected(event: ReservedRange) {
    const start = this.normalizeDate(event.startDate);
    const end = this.normalizeDate(event.endDate);

    if (this.checkOverlapedDates(start, end)) {
      this.dialogService.infoDialog('Error', 'Las fechas seleccionadas contienen fechas ya reservadas. Por favor, elija otras fechas.');
      this.datepicker.clearSelection();
      this.nights = 0;
      this.priceDifference = 0;
      return;
    }

    this.reservationStartDate = start;
    this.reservationEndDate = end;

    this.calculatePrice(start, end);
  }

  private calculatePrice(start: Date, end: Date) {
    if (start && end) {
      const diffMs = end.getTime() - start.getTime();
      this.nights = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      this.priceDifference = (this.nights * this.room.price) - this.reservation.price;
    }
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
