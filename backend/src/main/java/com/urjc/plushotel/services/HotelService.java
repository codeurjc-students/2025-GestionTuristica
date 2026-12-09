package com.urjc.plushotel.services;

import com.urjc.plushotel.dtos.request.HotelFilters;
import com.urjc.plushotel.dtos.request.HotelRequest;
import com.urjc.plushotel.dtos.response.HotelDTO;
import com.urjc.plushotel.entities.Hotel;
import com.urjc.plushotel.entities.Reservation;
import com.urjc.plushotel.entities.Room;
import com.urjc.plushotel.exceptions.HotelNotFoundException;
import com.urjc.plushotel.mappers.HotelDTOMapper;
import com.urjc.plushotel.repositories.HotelRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import static com.urjc.plushotel.specifications.HotelSpecifications.*;

@Service
public class HotelService {

    private final HotelRepository hotelRepository;
    private final RoomService roomService;
    private final ReservationService reservationService;
    private final ReservationChangeRequestService reservationChangeRequestService;

    public HotelService(HotelRepository hotelRepository, RoomService roomService,
                        ReservationService reservationService,
                        ReservationChangeRequestService reservationChangeRequestService) {
        this.hotelRepository = hotelRepository;
        this.roomService = roomService;
        this.reservationService = reservationService;
        this.reservationChangeRequestService = reservationChangeRequestService;
    }

    public Page<HotelDTO> getAll(int pageNumber, HotelFilters filters) {
        Specification<Hotel> specification = Specification.<Hotel>unrestricted()
                .and(hasDeletedFalse())
                .and(hasName(filters.getName()))
                .and(hasCountry(filters.getCountry()))
                .and(hasCity(filters.getCity()))
                .and(hasMinStars(filters.getStars()))
                .and(hasMinRating(filters.getRating()));

        Page<Hotel> hotels = hotelRepository.findAll(specification, Pageable.ofSize(5).withPage(pageNumber));
        return hotels.map(this::convertToDTO);
    }

    public HotelDTO getHotelBySlug(String slug) {
        return HotelDTOMapper.hotelCreateDtoMapper(findBySlug(slug));
    }

    public Hotel findBySlug(String slug) {
        return hotelRepository.findBySlug(slug).orElseThrow(
                () -> new HotelNotFoundException("This hotel doesn't exist")
        );
    }

    public HotelDTO createHotel(HotelRequest hotelRequest) {
        Hotel hotel = requestToHotel(hotelRequest);
        if (hotel.getRooms() != null) {
            for (Room room : hotelRequest.getRooms()) {
                room.setHotel(hotel);
            }
        }

        Hotel savedHotel = hotelRepository.save(hotel);

        return HotelDTOMapper.hotelCreateDtoMapper(savedHotel);
    }

    public HotelDTO updateHotel(HotelRequest hotel, String slug) {
        Hotel savedHotel = hotelRepository.findBySlug(slug).orElseThrow(
                () -> new HotelNotFoundException("This hotel doesn't exist")
        );

        savedHotel.setName(hotel.getName());
        savedHotel.setDescription(hotel.getDescription());
        savedHotel.setCountry(hotel.getCountry());
        savedHotel.setCity(hotel.getCity());
        savedHotel.setAddress(hotel.getAddress());
        savedHotel.setStars(hotel.getStars());
        savedHotel.setSlug(hotel.getSlug());

        Set<Long> updatedRoomIds =
                hotel.getRooms().stream().map(Room::getId).filter(Objects::nonNull).collect(Collectors.toSet());

        List<Room> roomsToDelete =
                savedHotel.getRooms().stream().filter(room -> (!room.isDeleted() && !updatedRoomIds.contains(room.getId()))).toList();

        for (Room room : roomsToDelete) {
            deleteRoom(room);
        }

        for (Room roomRequest : hotel.getRooms()) {
            if (roomRequest.getId() == null) {
                savedHotel.addRoom(roomRequest);
            } else {
                Room existingRoom = roomService.getRoomEntityById(roomRequest.getId());

                existingRoom.setName(roomRequest.getName());
                existingRoom.setDescription(roomRequest.getDescription());
                existingRoom.setPrice(roomRequest.getPrice());
                existingRoom.setClientId(roomRequest.getClientId());

                updatedRoomIds.add(existingRoom.getId());
            }
        }

        Hotel updatedHotel = hotelRepository.save(savedHotel);

        return HotelDTOMapper.hotelCreateDtoMapper(updatedHotel);
    }

    public void removeHotel(String slug) {
        Hotel hotelToRemove = hotelRepository.findBySlug(slug).orElseThrow(
                () -> new HotelNotFoundException("Hotel not found")
        );

        hotelToRemove.setDeleted(true);
        for (Room room : hotelToRemove.getRooms()) {
            deleteRoom(room);
        }
        hotelRepository.save(hotelToRemove);
    }

    private void deleteRoom(Room room) {
        roomService.deleteRoom(room.getId());
        for (Reservation reservation : room.getReservations()) {
            reservationService.cancelReservation(reservation.getReservationIdentifier());
        }

        reservationChangeRequestService.deleteChangeRequestsFromRoom(room.getId());
    }

    private Hotel requestToHotel(HotelRequest request) {
        return new Hotel(
                request.getName(),
                request.getDescription(),
                request.getCountry(),
                request.getCity(),
                request.getAddress(),
                request.getStars(),
                request.getSlug(),
                request.getRooms()
        );
    }

    private HotelDTO convertToDTO(Hotel hotel) {
        return new HotelDTO(
                hotel.getId(),
                hotel.getName(),
                hotel.getDescription(),
                hotel.getCountry(),
                hotel.getCity(),
                hotel.getAddress(),
                hotel.getStars(),
                hotel.getSlug(),
                hotel.getRating()
        );
    }

    public void updateRating(Double updatedHotelRating, Double updatedRoomRating, Long roomId) {

        Room room = roomService.updateRating(updatedRoomRating, roomId);
        Hotel hotel = findBySlug(room.getHotel().getSlug());
        hotel.setRating(updatedHotelRating);

        hotelRepository.save(hotel);
    }
}
