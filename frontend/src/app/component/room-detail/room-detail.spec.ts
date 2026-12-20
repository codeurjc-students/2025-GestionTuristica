import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoomDetail } from './room-detail';
import { Room } from '../../services/hotel.service';
import { of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { ReservationService } from '../../services/reservation.service';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { DialogService } from '../../services/dialog.service';
import { Datepicker } from '../datepicker/datepicker';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';

describe('RoomDetail', () => {
  let component: RoomDetail;
  let fixture: ComponentFixture<RoomDetail>;
  let roomServiceMock: any;
  let reservationServiceMock: any;
  let routerMock: any;
  let activatedRouteMock: any;
  let authServiceMock: any;
  let dialogServiceMock: any;
  let datepickerMock: any;

  const mockRoom: Room = {
    id: 1,
    name: 'Room Test',
    description: 'Test room',
    price: 30,
    rating: 4
  }

  const mockReservedRanges = [
    { startDate: new Date(2025, 11, 24), endDate: new Date(2025, 11, 26) },
    { startDate: new Date(2025, 11, 28), endDate: new Date(2025, 11, 31) }
  ]

  beforeEach(async () => {

    roomServiceMock = {
      getRoomByRoomId: jasmine.createSpy('getRoomByRoomId').and.returnValue(of(mockRoom))
    };

    reservationServiceMock = {
      getReservedDates: jasmine.createSpy('getReservedDates').and.returnValue(of(mockReservedRanges)),
      reserveRoom: jasmine.createSpy('reserveRoom').and.returnValue(of({}))
    };

    routerMock = {
      navigate: jasmine.createSpy('navigate')
    };

    activatedRouteMock = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy().and.returnValue('1')
        }
      }
    };

    authServiceMock = {
      isAuthenticated: jasmine.createSpy().and.returnValue(true)
    };

    dialogServiceMock = {
      infoDialog: jasmine.createSpy().and.returnValue(of({}))
    };

    datepickerMock = {
      clearSelection: jasmine.createSpy('clearSelection')
    }

    await TestBed.configureTestingModule({
      imports: [RoomDetail, NgxDaterangepickerMd.forRoot()],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: RoomService, useValue: roomServiceMock },
        { provide: ReservationService, useValue: reservationServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: DialogService, useValue: dialogServiceMock },
        { provide: Datepicker, useValue: datepickerMock },
        provideHttpClient()
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(RoomDetail);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.datepicker, 'clearSelection');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('room data and reserved ranges should be loaded on init', () => {
    expect(roomServiceMock.getRoomByRoomId).toHaveBeenCalledWith(1);
    expect(component.room).toEqual(mockRoom);
    expect(reservationServiceMock.getReservedDates).toHaveBeenCalledWith(1);
    expect(component.reservedDates).toEqual(mockReservedRanges);
  });

  it('should reserve room and navigate on success', () => {
    component.onDatesSelected({ startDate: new Date(2026, 0, 1), endDate: new Date(2026, 0, 4) });
    component.reserveRoom();

    expect(reservationServiceMock.reserveRoom).toHaveBeenCalled();
    const [roomId, reservation] = reservationServiceMock.reserveRoom.calls.argsFor(0);

    expect(roomId).toBe(1);
    expect(reservation.startDate).toEqual('2026-01-01');
    expect(reservation.endDate).toEqual('2026-01-04');
    expect(routerMock.navigate).toHaveBeenCalled();
  });

  it('should block overlaped dates and create a dialog', () => {
    component.onDatesSelected({ startDate: new Date(2025, 11, 25), endDate: new Date(2025, 11, 29) });
    expect(dialogServiceMock.infoDialog).toHaveBeenCalledWith('Error', 'Las fechas seleccionadas contienen fechas ya reservadas. Por favor, elija otras fechas.');
    expect(component.datepicker.clearSelection).toHaveBeenCalled();
    expect(component.reservationStartDate).toBeUndefined();
    expect(component.reservationEndDate).toBeUndefined();
  });
});
