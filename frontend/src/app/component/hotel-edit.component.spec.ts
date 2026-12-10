import { HotelService } from './../services/hotel.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { HotelEdit } from './hotel-edit.component';
import { provideHttpClient } from '@angular/common/http';
import { DialogService } from '../services/dialog.service';
import { RoomService } from '../services/room.service';

describe('HotelEdit', () => {

  let component: HotelEdit;
  let fixture: ComponentFixture<HotelEdit>;
  let hotelServiceMock: any;
  let routerMock: any;
  let activatedRouteMock: any;
  let dialogServiceMock: any;
  let roomServiceMock: any;

  const mockHotel = {
    name: 'Hotel Test',
    description: 'Hotel de test',
    country: 'España',
    city: 'Test City',
    address: 'C/ Test, 123',
    stars: 4,
    slug: 'hotel-test',
    rooms: [
      {
        name: 'Habitación 1',
        description: 'Habitación test',
        price: 50,
        available: true
      }
    ]
  };

  beforeEach(async () => {
    hotelServiceMock = {
      getHotelBySlug: jasmine.createSpy('getHotelBySlug').and.returnValue(of(mockHotel)),
      updateHotel: jasmine.createSpy('updateHotel').and.returnValue(of({ ...mockHotel, name: 'Hotel Test Name', slug: 'hotel-test-name' }))
    }

    routerMock = {
      navigate: jasmine.createSpy('navigate')
    };

    activatedRouteMock = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy().and.returnValue('hotel-test')
        }
      }
    };

    dialogServiceMock = {
      infoDialog: jasmine.createSpy('infoDialog').and.returnValue(of(true))
    }

    await TestBed.configureTestingModule({
      imports: [HotelEdit],
      providers: [
        { provide: ActivatedRoute, useValue: activatedRouteMock },
        { provide: HotelService, useValue: hotelServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: DialogService, useValue: dialogServiceMock },
        { provide: RoomService, useValue: roomServiceMock },
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HotelEdit);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.hotelImages, 'loadHotelImages').and.returnValue();
    spyOn(component.hotelImages, 'loadRoomImages').and.returnValue();
    spyOn(component.hotelImages, 'initializeRoom').and.returnValue('aaaa-bbbb-cccc');
    spyOn(component.hotelImages, 'deleteRoomImages').and.returnValue();
    spyOn(component.hotelImages, 'assignRoomIds').and.returnValue();
    spyOn(component.hotelImages, 'updateImages').and.returnValue();
  });

  it('Hotel data should be loaded on init', () => {
    component.ngOnInit();

    expect(component.slug).toBe('hotel-test');
    expect(hotelServiceMock.getHotelBySlug).toHaveBeenCalledWith('hotel-test');
    expect(component.hotelModel.name).toBe('Hotel Test');
    expect(component.hotelModel.rooms.length).toBe(1);
    expect(component.hotelImages.loadHotelImages).toHaveBeenCalledWith('hotel-test');
  });

  it('Submit should work and call updateHotel', () => {
    component.hotelModel = { ...mockHotel, name: 'Hotel Test Name' };

    component.submit();

    expect(hotelServiceMock.updateHotel).toHaveBeenCalled();
    const [hotelSent, slugSent] = hotelServiceMock.updateHotel.calls.mostRecent().args;

    expect(hotelSent.slug).toBe('hotel-test-name');
    expect(slugSent).toBe('hotel-test');
    expect(component.hotelImages.assignRoomIds).toHaveBeenCalled();
    expect(component.hotelImages.updateImages).toHaveBeenCalledWith('hotel-test-name');
    expect(dialogServiceMock.infoDialog).toHaveBeenCalledWith('Éxito', 'El hotel se ha actualizado correctamente.');
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should add room when addRoom is called', () => {
    component.hotelModel = { ...mockHotel, rooms: [] };
    component.roomModel = { name: 'Added Room', description: 'Desc', price: 100 };

    component.addRoom();

    expect(component.hotelModel.rooms.length).toBe(1);
    expect(component.hotelModel.rooms[0].name).toBe('Added Room');
    expect(component.roomModel.name).toBe('');
    expect(component.roomModel.description).toBe('');
    expect(component.roomModel.price).toBe(0);
  });

  it('should update room when updateRoom is called', () => {
    component.hotelModel = { ...mockHotel, rooms: [{ name: 'Room', description: 'Desc', price: 100 }] };
    component.roomModel = { name: 'Updated room', description: 'Updated desc', price: 50 };
    component.selectedRoomIndex = 0;

    component.updateRoom();

    expect(component.hotelModel.rooms[0].name).toBe('Updated room');
    expect(component.hotelModel.rooms[0].description).toBe('Updated desc');
    expect(component.hotelModel.rooms[0].price).toBe(50);
    expect(component.roomModel.name).toBe('');
    expect(component.roomModel.description).toBe('');
    expect(component.roomModel.price).toBe(0);
  });

  it('should cancel room creation when cancelRoomCreation is called', () => {
    component.roomModel = { name: 'Added Room', description: 'Desc', price: 100 };
    component.creatingRoom = true;
    component.showForm = true;
    component.cancelRoomCreation();

    expect(component.roomModel.name).toBe('');
    expect(component.roomModel.description).toBe('');
    expect(component.roomModel.price).toBe(0);
    expect(component.creatingRoom).toBe(false);
    expect(component.showForm).toBe(false);
  });

  it('should cancel room updating when cancelRoomUpdate is called', () => {
    component.roomModel = { name: 'Added Room', description: 'Desc', price: 100 };
    component.updatingRoom = true;
    component.showForm = true;
    component.selectedRoomIndex = 0;
    component.cancelRoomUpdate();

    expect(component.roomModel.name).toBe('');
    expect(component.roomModel.description).toBe('');
    expect(component.roomModel.price).toBe(0);
    expect(component.updatingRoom).toBe(false);
    expect(component.showForm).toBe(false);
    expect(component.selectedRoomIndex).toBe(-1);
  });

  it('should remove room when removeRoom is called', () => {

    component.hotelModel = { ...mockHotel, rooms: [{ name: 'Room', description: 'Desc', price: 100, clientId: 'aaaa-bbbb-cccc' }] };

    component.removeRoom(component.hotelModel.rooms[0]);

    expect(component.hotelModel.rooms.length).toBe(0);
    expect(component.hotelImages.deleteRoomImages).toHaveBeenCalledWith('aaaa-bbbb-cccc');
  });

  it('should initialize rooms and load their images when loadRooms is called', () => {

    component.hotelModel = {
      ...mockHotel,
      rooms: [
        { id: 1, name: 'Room1', description: 'Desc1', price: 100, clientId: 'aaaa-bbbb-cccc' },
        { id: 2, name: 'Room2', description: 'Desc2', price: 200, clientId: 'dddd-eeee-ffff' }
      ]
    };

    component.loadRooms();

    expect(component.hotelImages.initializeRoom).toHaveBeenCalledWith('Room1', 1);
    expect(component.hotelImages.loadRoomImages).toHaveBeenCalledWith(1);
    expect(component.hotelImages.initializeRoom).toHaveBeenCalledWith('Room2', 2);
    expect(component.hotelImages.loadRoomImages).toHaveBeenCalledWith(2);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
