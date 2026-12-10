package com.urjc.plushotel.dtos.response;

import com.urjc.plushotel.entities.ImageType;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class HotelImageDTO {

    private Long id;
    private String url;
    private Long hotelId;
    private Long roomId;
    private ImageType type;
    private int position;

    public HotelImageDTO(Long id, String url, Long hotelId, int position, ImageType type) {
        this.id = id;
        this.url = url;
        this.hotelId = hotelId;
        this.position = position;
        this.type = type;
    }

    public HotelImageDTO(Long id, String url, Long hotelId, Long roomId, int position, ImageType type) {
        this.id = id;
        this.url = url;
        this.hotelId = hotelId;
        this.roomId = roomId;
        this.position = position;
        this.type = type;
    }
}
