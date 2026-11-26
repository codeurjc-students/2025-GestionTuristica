package com.urjc.plushotel.initializer.data;

import com.urjc.plushotel.entities.User;

public record UsersData(
        User userWithEmail,
        User user1,
        User user2
) {
}
