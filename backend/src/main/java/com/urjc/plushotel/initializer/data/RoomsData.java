package com.urjc.plushotel.initializer.data;

import com.urjc.plushotel.entities.Room;

public record RoomsData(
        Room lasFuentesBasicRoom,
        Room lasFuentesPremiumRoom,
        Room cordobaCenterBasicRoom,
        Room solBasicRoom,
        Room solPremiumRoom
) {
}
