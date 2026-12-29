package com.app.controller;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.app.pojos.Role;
import com.app.pojos.User;
import com.app.service.UserServiceImpl;

final class SessionAccess {
    static final String USER_ID = "authenticatedUserId";

    private SessionAccess() {}

    static User requireUser(HttpServletRequest request, UserServiceImpl users) {
        HttpSession session = request.getSession(false);
        Object id = session == null ? null : session.getAttribute(USER_ID);
        User user = id instanceof Integer ? users.findSessionUser((Integer) id) : null;
        if (user == null || user.getRole() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in first");
        }
        return user;
    }

    static void requireAdmin(HttpServletRequest request, UserServiceImpl users) {
        if (requireUser(request, users).getRole() != Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access is required");
        }
    }

    static void requireSelfOrAdmin(HttpServletRequest request, UserServiceImpl users, int userId) {
        User user = requireUser(request, users);
        if (user.getRole() != Role.ADMIN && user.getId() != userId) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access is not allowed");
        }
    }
}
