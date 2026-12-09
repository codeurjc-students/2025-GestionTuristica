import { ComponentFixture, TestBed } from "@angular/core/testing";
import { HotelCreateComponent } from "./hotel-create.component";
import { HotelService, Room, RoomRequest } from "../services/hotel.service";
import { Router } from "@angular/router";
import { of } from 'rxjs';
import { NgForm } from "@angular/forms";
import { DialogService } from "../services/dialog.service";

describe('HotelCreateComponent', () => {
    let component: HotelCreateComponent;
    let fixture: ComponentFixture<HotelCreateComponent>;
    let hotelServiceMock: any;
    let routerMock: any;
    let dialogServiceMock: any;

    const mockHotel = {
        name: 'HotelTest',
        description: 'Test hotel',
        country: 'CountryTest',
        city: "CityTest",
        address: 'AddressTest',
        stars: 4,
        slug: 'hotel-test',
        rooms: []
    };

    beforeEach(async () => {
        hotelServiceMock = {
            create: jasmine.createSpy('create').and.returnValue(of({ mockHotel }))
        };

        routerMock = {
            navigate: jasmine.createSpy('navigate')
        };

        dialogServiceMock = {
            confirmationDialog: jasmine.createSpy('confirmationDialog').and.returnValue(of(true)),
            infoDialog: jasmine.createSpy('infoDialog').and.returnValue(of(true))
        }

        await TestBed.configureTestingModule({
            imports: [HotelCreateComponent],
            providers: [
                { provide: HotelService, useValue: hotelServiceMock },
                { provide: Router, useValue: routerMock },
                { provide: DialogService, useValue: dialogServiceMock }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(HotelCreateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        spyOn(component.hotelImages, 'initializeRoom').and.returnValue('aaaa-bbbb-cccc');
        spyOn(component.hotelImages, 'deleteRoomImages').and.returnValue();
        spyOn(component.hotelImages, 'assignRoomIds').and.returnValue();
        spyOn(component.hotelImages, 'updateImages').and.returnValue();
    });

    it('Create component', () => {
        expect(component).toBeTruthy();
    });

    it('Slug should be generated successfully when submitting', () => {
        component.hotelModel.name = "Hotel España Test";
        component.submit(new NgForm([], []));
        expect(component.hotelModel.slug).toBe('hotel-espana-test');
    });

    it('Submit should call hotelService create and navigate to main page', () => {
        component.hotelModel.name = 'Hotel Test';
        component.submit(new NgForm([], []));
        expect(hotelServiceMock.create).toHaveBeenCalled();
        expect(component.hotelImages.assignRoomIds).toHaveBeenCalled();
        expect(dialogServiceMock.infoDialog).toHaveBeenCalledWith('Éxito', 'El hotel se ha creado correctamente.');
        expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
    });

    it('Room should be added when addRoom is called', () => {
        const room: RoomRequest = { name: 'Room 1', description: 'Test', price: 30 };
        component.roomModel = room;
        component.addRoom();
        expect(component.hotelImages.initializeRoom).toHaveBeenCalledWith(room.name);
        expect(component.hotelModel.rooms.length).toBe(1);
        expect(component.hotelModel.rooms[0]).toEqual({ ...room, clientId: 'aaaa-bbbb-cccc' });
    });

    it('Room should be removed when removeRoom is called', () => {
        const room1: Room = { id: 1, name: 'Room 1', description: '', price: 30 };
        const room2: Room = { id: 1, name: 'Room 2', description: '', price: 50 };
        component.hotelModel.rooms = [room1, room2];
        component.removeRoom(room1);
        expect(component.hotelImages.deleteRoomImages).toHaveBeenCalled();
        expect(component.hotelModel.rooms.length).toBe(1);
        expect(component.hotelModel.rooms[0]).toEqual(room2);
    });

    it('The value of showForm should be toggled when toggleRoomFormVisibility is called', () => {
        expect(component.showForm).toBeFalse();
        component.toggleRoomFormVisibility();
        expect(component.showForm).toBeTrue();
    });
});