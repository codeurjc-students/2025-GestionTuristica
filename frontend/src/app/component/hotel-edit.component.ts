import { HotelRequest, HotelService, RoomRequest } from './../services/hotel.service';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Hotel } from '../services/hotel.service';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../services/room.service';
import { StarRating } from "./star-rating/star-rating";
import { EditableImage } from '../services/image-service';
import { HotelImages } from './hotel-images/hotel-images';
import { DialogService } from '../services/dialog.service';

@Component({
  selector: 'hotel-edit',
  standalone: true,
  imports: [FormsModule, StarRating, HotelImages],
  templateUrl: './hotel-edit.component.html',
  styleUrl: './hotel-edit.component.scss'
})
export class HotelEdit implements OnInit {
  slug!: string;
  hotel!: Hotel;

  hotelModel: HotelRequest = {
    name: '',
    description: '',
    country: '',
    city: '',
    address: '',
    stars: 1,
    slug: '',
    rooms: [] as RoomRequest[],
    images: [] as EditableImage[]
  };

  selectedRoomIndex: number = -1;
  creatingRoom = false;
  showForm = false;
  updatingRoom = false;
  roomModel: RoomRequest = { name: '', description: '', price: 0 };

  @ViewChild(HotelImages)
  hotelImages!: HotelImages;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly hotelService: HotelService,
    private readonly roomService: RoomService,
    private readonly router: Router,
    private readonly dialogService: DialogService
  ) { };

  ngOnInit() {
    this.slug = String(this.route.snapshot.paramMap.get('slug'));

    this.hotelService.getHotelBySlug(this.slug).subscribe({
      next: (data) => {
        this.hotel = data;
        this.hotelModel = {
          ...this.hotel,
          images: []
        };
        this.loadRooms();
        this.hotelImages.loadHotelImages(this.slug);
      },
      error: () => {
        this.dialogService.infoDialog('Error', 'Ha ocurrido un error intentando cargar el hotel. Inténtalo de nuevo más tarde.').subscribe(
          () => this.router.navigate(['/'])
        );
      }
    })
  }

  submit() {
    let oldSlug = this.hotelModel.slug;
    this.hotelModel.slug = this.hotelModel.name.toLowerCase().replaceAll(' ', '-').replaceAll('ñ', 'n').replaceAll(/[^\w-]+/g, '');
    this.hotelService.updateHotel(this.hotelModel, oldSlug).subscribe({
      next: (data) => {
        this.hotelImages.assignRoomIds(data.rooms);
        this.hotelImages.updateImages(data.slug);
        this.dialogService.infoDialog('Éxito', 'El hotel se ha actualizado correctamente.').subscribe(() => this.router.navigate(['/']));
      },
      error: () => {
        this.dialogService.infoDialog('Error', 'Ha ocurrido un error actualizando el hotel. Inténdtalo de nuevo más tarde.').subscribe(
          () => this.router.navigate(['/'])
        )
      }
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }

  toggleRoomFormVisibility() {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.creatingRoom = false;
      this.updatingRoom = false;
    }
  }

  resetSelectedRoomIndex() {
    this.selectedRoomIndex = -1;
  }

  showRoomUpdateForm() {
    this.updatingRoom = true;
    if (this.showForm) {
      this.cancelRoomCreation();
    }
    this.toggleRoomFormVisibility();
  }

  startRoomCreation() {
    this.creatingRoom = true;
    if (this.showForm) {
      this.cancelRoomUpdate();
    }
    this.toggleRoomFormVisibility();
  }

  startRoomUpdate(room: RoomRequest, index: number) {
    this.selectedRoomIndex = index;
    this.showRoomUpdateForm();
    this.roomModel = { ...room };
  }

  addRoom() {
    this.hotelModel.rooms = this.hotelModel.rooms || [];
    const roomKey = this.hotelImages.initializeRoom(this.roomModel.name);
    this.hotelModel.rooms.push(
      {
        ...this.roomModel,
        clientId: roomKey
      }
    );
    this.resetRoomForm();
    this.toggleRoomFormVisibility();
  }

  updateRoom() {
    const room = this.hotelModel.rooms[this.selectedRoomIndex];
    Object.assign(room, this.roomModel);
    if (room.clientId) {
      this.hotelImages.updateRoomName(room.clientId, room.name);
    }
    this.resetRoomForm();
    this.toggleRoomFormVisibility();
    this.resetSelectedRoomIndex();
  }

  cancelRoomCreation() {
    this.creatingRoom = false;
    this.resetRoomForm();
    this.toggleRoomFormVisibility();
  }

  cancelRoomUpdate() {
    this.updatingRoom = false;

    this.toggleRoomFormVisibility();
    this.resetSelectedRoomIndex();
    this.resetRoomForm();
  }

  removeRoom(room: RoomRequest) {
    this.hotelModel.rooms = this.hotelModel.rooms.filter(r => r !== room);
    this.hotelImages.deleteRoomImages(room.clientId!);
  }

  loadRooms() {
    this.roomService.getNonPaginatedRoomsByHotelSlug(this.hotel.slug).subscribe({
      next: (data) => {
        this.hotelModel.rooms = data;
        for (const room of this.hotelModel.rooms) {
          room.clientId = this.hotelImages.initializeRoom(room.name, room.id);
          this.hotelImages.loadRoomImages(room.id!);
        }
      },
      error: () => {
        this.dialogService.infoDialog('Error', 'Ha ocurrido un error intentando cargar el hotel. Inténtalo de nuevo más tarde.').subscribe(
          () => this.router.navigate(['/'])
        );
      }
    });
  }

  resetRoomForm() {
    this.roomModel = { name: '', description: '', price: 0 };
  }
}
