import { DialogService } from './../services/dialog.service';

import { Component, ViewChild } from "@angular/core";
import { FormsModule, NgForm } from "@angular/forms";
import { Router } from "@angular/router";
import { HotelService, HotelRequest, RoomRequest } from "../services/hotel.service";
import { StarRating } from "./star-rating/star-rating";
import { EditableImage } from '../services/image-service';
import { HotelImages } from './hotel-images/hotel-images';

@Component({
    selector: 'hotel-create',
    standalone: true,
    imports: [FormsModule, StarRating, HotelImages],
    templateUrl: './hotel-create.component.html',
    styleUrl: './hotel-create.component.scss'
})
export class HotelCreateComponent {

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


    roomModel: RoomRequest = {
        name: '',
        description: '',
        price: 0
    }

    showForm: boolean = false;

    @ViewChild(HotelImages)
    hotelImages!: HotelImages;

    constructor(private readonly hotelService: HotelService, private readonly router: Router, private readonly dialogService: DialogService) { }

    submit(hotelForm: NgForm) {
        if (hotelForm.invalid) {
            this.dialogService.infoDialog('Error', 'Es necesario rellenar todos los campos');
            return;
        }

        this.hotelModel.slug = this.hotelModel.name.toLowerCase().replaceAll(' ', '-').replaceAll('ñ', 'n').replaceAll(/[^\w-]+/g, '');
        this.hotelService.create(this.hotelModel).subscribe({
            next: data => {
                this.hotelImages.assignRoomIds(data.rooms);
                this.hotelImages.updateImages(data.slug);
                this.dialogService.infoDialog('Éxito', 'El hotel se ha creado correctamente.').subscribe(() => this.router.navigate(['/']));
            },
            error: () => this.dialogService.infoDialog('Error', 'Ha habido un error creando el hotel')
        });
    }

    toggleRoomFormVisibility() {
        this.showForm = !this.showForm;
    }

    addRoom() {
        if (!(this.roomModel.description && this.roomModel.name && this.roomModel.price)) {
            this.dialogService.infoDialog('Error', 'Es necesario rellenar todos los campos para crear la habitación')
            return;
        }

        const roomKey = this.hotelImages.initializeRoom(this.roomModel.name); // sería añadir el nombre, pero revisar cómo hacerlo bien
        this.hotelModel.rooms.push(
            {
                ...this.roomModel,
                clientId: roomKey
            }
        );
        this.resetRoomForm();
        this.toggleRoomFormVisibility();
    }

    removeRoom(room: RoomRequest) {
        this.hotelModel.rooms = this.hotelModel.rooms.filter(r => r !== room);
        this.hotelImages.deleteRoomImages(room.clientId!); // en principio está bien, pero revisar
    }

    resetRoomForm() {
        this.roomModel = {
            name: '',
            description: '',
            price: 0,
        };
    }

    cancelRoomCreation() {
        this.resetRoomForm();
        this.toggleRoomFormVisibility();
    }

    cancel() {
        this.router.navigate(['/']);
    }
}
