package com.urjc.plushotel.initializer;

import com.urjc.plushotel.initializer.data.RoomsData;
import com.urjc.plushotel.services.ImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class ImagesDatabaseInitializer {

    private final ImageService imageService;

    public void insertImages(RoomsData roomsData) {

        imageService.uploadImage(loadImage("assets/gran-hotel-las-fuentes.jpg"),
                roomsData.lasFuentesBasicRoom().getHotel().getSlug(), 0);

        imageService.uploadImage(loadImage("assets/gran-hotel-las-fuentes-2.jpg"),
                roomsData.lasFuentesBasicRoom().getHotel().getSlug(), 1);

        imageService.uploadImage(loadImage("assets/las-fuentes-hab-basica.jpg"),
                roomsData.lasFuentesBasicRoom().getId(), 0);

        imageService.uploadImage(loadImage("assets/las-fuentes-hab-basica-2.jpg"),
                roomsData.lasFuentesBasicRoom().getId(), 1);

        imageService.uploadImage(loadImage("assets/las-fuentes-hab-premium.jpg"),
                roomsData.lasFuentesPremiumRoom().getId(), 0);

        imageService.uploadImage(loadImage("assets/las-fuentes-hab-premium-2.jpg"),
                roomsData.lasFuentesPremiumRoom().getId(), 1);

        imageService.uploadImage(loadImage("assets/cordoba-center.jpg"),
                roomsData.cordobaCenterBasicRoom().getHotel().getSlug(), 0);

        imageService.uploadImage(loadImage("assets/cordoba-center-2.jpg"),
                roomsData.cordobaCenterBasicRoom().getHotel().getSlug(), 1);

        imageService.uploadImage(loadImage("assets/cordoba-center-hab-basica.jpg"),
                roomsData.cordobaCenterBasicRoom().getId(), 0);

        imageService.uploadImage(loadImage("assets/cordoba-center-hab-basica-2.jpg"),
                roomsData.cordobaCenterBasicRoom().getId(), 1);

        imageService.uploadImage(loadImage("assets/sol-pelicanos-ocas.jpg"),
                roomsData.solBasicRoom().getHotel().getSlug(), 0);

        imageService.uploadImage(loadImage("assets/sol-pelicanos-ocas-2.jpg"),
                roomsData.solBasicRoom().getHotel().getSlug(), 1);

        imageService.uploadImage(loadImage("assets/sol-hab-basica.jpg"),
                roomsData.solBasicRoom().getId(), 0);

        imageService.uploadImage(loadImage("assets/sol-hab-basica-2.jpg"),
                roomsData.solBasicRoom().getId(), 1);

        imageService.uploadImage(loadImage("assets/sol-hab-premium.jpg"),
                roomsData.solPremiumRoom().getId(), 0);

        imageService.uploadImage(loadImage("assets/sol-hab-premium-2.jpg"),
                roomsData.solPremiumRoom().getId(), 1);
    }

    private MultipartFile loadImage(String path) {

        try {
            ClassPathResource resource = new ClassPathResource(path);

            if (!resource.exists()) {
                throw new IllegalArgumentException("Image " + path + " wasn't found");
            }

            String fileName = resource.getFilename();

            return new ClassPathMultipartFile(
                    "file",
                    fileName,
                    getContentType(fileName),
                    resource.getInputStream()
            );
        } catch (IOException e) {
            throw new IllegalStateException("Couldn't load image: " + path);
        }
    }

    private String getContentType(String filename) {

        if (filename == null) {
            throw new IllegalArgumentException("File has no name");
        }

        if (filename.endsWith(".png")) {
            return MediaType.IMAGE_PNG_VALUE;
        }

        if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) {
            return MediaType.IMAGE_JPEG_VALUE;
        }

        if (filename.endsWith(".webp")) {
            return "image/webp";
        }

        throw new IllegalArgumentException("File doesn't have a supported image format " + filename);
    }
}
