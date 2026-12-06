package com.urjc.plushotel.mappers;

import com.urjc.plushotel.dtos.response.HotelDTO;
import com.urjc.plushotel.dtos.response.RoomDTO;
import com.urjc.plushotel.entities.Hotel;
import com.urjc.plushotel.entities.Room;

import java.util.List;

public class HotelDTOMapper {

    public static HotelDTO hotelCreateDtoMapper(Hotel hotel) {

        List<RoomDTO> roomDTOs = hotel.getRooms().stream().map(HotelDTOMapper::roomCreateDtoMapper).toList();

        return new HotelDTO(
                hotel.getId(),
                hotel.getName(),
                hotel.getDescription(),
                hotel.getCountry(),
                hotel.getCity(),
                hotel.getAddress(),
                hotel.getStars(),
                hotel.getSlug(),
                hotel.getRating(),
                roomDTOs
        );
    }

    public static RoomDTO roomCreateDtoMapper(Room room) {

        return new RoomDTO(
                room.getId(),
                room.getName(),
                room.getDescription(),
                room.getPrice(),
                room.getClientId()
        );
    }
}
