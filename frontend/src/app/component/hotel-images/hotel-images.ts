import { Router } from '@angular/router';
import { Component } from '@angular/core';
import { EditableImage, ImageService } from '../../services/image-service';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../../services/room.service';
import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { Room } from '../../services/hotel.service';

export interface RoomImages {
    clientId: string;
    name: string;
    roomId?: number;
    images: EditableImage[];
}
@Component({
    selector: 'app-hotel-images',
    imports: [FormsModule, CdkDropList, CdkDrag, CdkDropListGroup],
    templateUrl: './hotel-images.html',
    styleUrl: './hotel-images.scss',
})
export class HotelImages {

    hotelImages: EditableImage[] = [];

    roomImages: RoomImages[] = [];

    imagesToDelete: number[] = [];

    constructor(
        private readonly imageService: ImageService,
        private readonly roomService: RoomService,
        private readonly router: Router
    ) { }

    onFilesSelected(event: any) {
        const input = event.target as HTMLInputElement;

        const files = Array.from(input.files || []);

        for (const file of files) {
            this.hotelImages.push({
                file,
                type: 'HOTEL',
                previewUrl: URL.createObjectURL(file),
                position: 0
            });
        };

        this.updatePositions(this.hotelImages);
    }

    updatePositions(images: EditableImage[]) {
        for (const [index, img] of images.entries()) {
            img.position = index;
        }
    }

    drop(event: CdkDragDrop<EditableImage[]>) {

        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
            this.updatePositions(event.container.data);
        } else {
            transferArrayItem(event.previousContainer.data, event.container.data, event.previousIndex, event.currentIndex);
            this.updatePositions(event.previousContainer.data);
            this.updatePositions(event.container.data);
            this.updateType(event.container.data[event.currentIndex], event.container.id);
        }
    }

    updateImages(hotelSlug: string) {
        for (const image of this.hotelImages) {
            if (image.file) {
                const formData = new FormData();
                formData.append('file', image.file);
                this.imageService.uploadHotelImage(formData, hotelSlug, image.position).subscribe();
            } else if (image.id) {
                this.imageService.updateImage(image.id, image).subscribe();
            }
        }

        for (const roomImagesList of Object.values(this.roomImages)) {
            for (const image of roomImagesList.images) {
                if (image.file) {
                    const formData = new FormData();
                    formData.append('file', image.file);
                    this.imageService.uploadRoomImage(formData, roomImagesList.roomId!, image.position).subscribe();
                } else if (image.id) {
                    image.roomId = roomImagesList.roomId;
                    this.imageService.updateImage(image.id, image).subscribe();
                }
            }
        }

        for (const imageId of this.imagesToDelete) {
            this.imageService.deleteImage(imageId).subscribe();
        }
    }

    updateType(image: EditableImage, listId: string) {
        if (listId.startsWith('hotel')) {
            image.type = 'HOTEL';
            image.roomId = undefined;
            image.roomKey = undefined;
        } else {
            image.type = 'ROOM';
            image.roomId = undefined;
            const roomKey = listId.replace('room-', '');
            image.roomKey = roomKey;
        }
    }

    removeImage(list: EditableImage[], image: EditableImage) {
        const imageIndex = list.indexOf(image);

        if (imageIndex === -1) return;

        if (image.previewUrl) {
            URL.revokeObjectURL(image.previewUrl);
        }

        list.splice(imageIndex, 1);

        this.updatePositions(list);

        if (image.id) {
            this.imagesToDelete.push(image.id);
        }
    }

    loadHotelImages(hotelSlug: string) {
        this.imageService.getImagesByHotelSlug(hotelSlug).subscribe(
            (data) => {
                this.hotelImages = data
            }
        );
    }

    loadRoomImages(roomId: number) {
        this.imageService.getImagesByRoomId(roomId).subscribe(
            (data) => {
                const selectedRoomImages = this.roomImages.find(r => r.roomId === roomId);
                if (selectedRoomImages) {
                    selectedRoomImages.images = data;
                }
            }
        );
    }

    initializeRoom(name: string, roomId?: number, images?: EditableImage[]): string {
        const roomKey = crypto.randomUUID();

        this.roomImages.push(
            {
                name: name,
                clientId: roomKey,
                roomId: roomId,
                images: images ?? []
            }
        )

        return roomKey;
    }

    deleteRoomImages(clientId: string) {
        const index = this.roomImages.findIndex(room => room.clientId == clientId);

        if (index === -1) return;

        const roomImagesToDelete = this.roomImages[index];

        for (const image of roomImagesToDelete.images) {
            if (image.previewUrl) {
                URL.revokeObjectURL(image.previewUrl);
            }

            if (image.id) {
                this.imagesToDelete.push(image.id);
            }
        }

        this.roomImages.splice(index, 1);
    }

    assignRoomIds(rooms: Room[]) {
        for (const room of rooms) {
            const roomImageList = this.roomImages.find(r => r.clientId === room.clientId);

            if (roomImageList) {
                roomImageList.roomId = room.id;
            }
        }
    }

    updateRoomName(roomKey: string, name: string) {
        const updatedRoomImages = this.roomImages.find(r => r.clientId === roomKey);

        if (updatedRoomImages) {
            updatedRoomImages.name = name;
        }
    }
}



