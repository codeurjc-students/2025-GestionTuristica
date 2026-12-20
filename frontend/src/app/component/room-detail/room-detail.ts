import { ImageService } from './../../services/image-service';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, ViewChild } from '@angular/core';
import { Room, RoomService } from '../../services/room.service';
import { ReservationService, ReservedRange } from '../../services/reservation.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Review, ReviewService } from '../../services/review.service';
import { Image } from '../../services/image-service';
import { A11yModule } from "@angular/cdk/a11y";
import { Datepicker } from '../datepicker/datepicker';
import { DialogService } from '../../services/dialog.service';

@Component({
  selector: 'app-room-detail',
  imports: [
    A11yModule,
    Datepicker
  ],
  templateUrl: './room-detail.html',
  styleUrl: './room-detail.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RoomDetail implements OnInit {
  @ViewChild(Datepicker) datepicker!: Datepicker;
  roomId!: number;
  room!: Room;
  reservationStartDate?: Date;
  reservationEndDate?: Date;
  totalPrice?: number;
  nights: number = 0;
  reservedDates: ReservedRange[] = [];
  reviews: Review[] = [];
  images: Image[] = [];
  pageNumber: number = 0;
  firstPage!: boolean;
  lastPage!: boolean;
  numberOfReviews!: number;
  numberOfPages!: number;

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
    private readonly roomService: RoomService,
    private readonly reservationService: ReservationService,
    private readonly router: Router,
    private readonly authService: AuthService,
    private readonly reviewService: ReviewService,
    private readonly imageService: ImageService,
    private readonly dialogService: DialogService
  ) { };

  ngOnInit(): void {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));

    this.roomService.getRoomByRoomId(this.roomId).subscribe({
      next: (data) => {
        this.room = data;
        this.imageService.getImagesByRoomId(this.roomId).subscribe({
          next: (data) => this.images = data,
          error: () => this.router.navigate(['/error'])
        });
      }
    });

    this.reservationService.getReservedDates(this.roomId).subscribe({
      next: (data) => {
        this.reservedDates = data.map(range => ({
          startDate: this.normalizeDate(new Date(range.startDate)),
          endDate: this.normalizeDate(new Date(range.endDate))
        }));
      }
    });

    this.loadReviews(this.pageNumber);
  }

  normalizeDate(date: Date): Date {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    return normalizedDate;
  }

  reserveRoom() {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    if (this.reservationStartDate && this.reservationEndDate) {
      const startDate = this.dateToString(this.reservationStartDate);
      const endDate = this.dateToString(this.reservationEndDate);
      const reservationRequest = { startDate: startDate, endDate: endDate }
      this.reservationService.reserveRoom(this.roomId, reservationRequest).subscribe({
        next: () => void this.router.navigate(['/']),
        error: (err) => console.error(err)
      });
    }
  }

  dateToString(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onDatesSelected(event: ReservedRange) {
    const start = this.normalizeDate(event.startDate);
    const end = this.normalizeDate(event.endDate);

    if (this.checkOverlapedDates(start, end)) {
      this.dialogService.infoDialog('Error', 'Las fechas seleccionadas contienen fechas ya reservadas. Por favor, elija otras fechas.');
      this.datepicker.clearSelection();
      this.totalPrice = undefined;
      this.nights = 0;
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
      this.totalPrice = this.nights * this.room.price;
    }
  }

  checkOverlapedDates(startDate: Date, endDate: Date): boolean {
    return this.reservedDates.some(range =>
      (startDate < range.endDate) && (endDate > range.startDate)
    );
  }

  loadReviews(page: number) {
    this.reviewService.getReviewsByRoom(this.roomId, page).subscribe({
      next: (data) => {
        this.reviews = data.content;
        this.pageNumber = data.number;
        this.firstPage = data.first;
        this.lastPage = data.last;
        this.numberOfReviews = data.totalElements;
        this.numberOfPages = data.totalPages;

      },
      error: () => this.router.navigate(['/error'])
    });
  }

  nextPage() {
    if (!this.lastPage) {
      this.pageNumber++;
      this.loadReviews(this.pageNumber);
    }
  }

  previousPage() {
    if (!this.firstPage) {
      this.pageNumber--;
      this.loadReviews(this.pageNumber);
    }
  }

  cancel() {
    this.router.navigate(['/']);
  }

}
