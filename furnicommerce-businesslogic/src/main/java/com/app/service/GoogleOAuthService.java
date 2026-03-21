package com.app.service;

import com.app.dao.UserRepository;
import com.app.dto.GoogleOAuthRequest;
import com.app.pojos.User;
import com.app.util.GoogleJWTUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class GoogleOAuthService {

    @Autowired
    private UserRepository userRepository;

    public User handleGoogleLogin(GoogleOAuthRequest req) {
        // Minimal logic: verify token and create or return user
        String googleId = GoogleJWTUtil.verifyAndGetSub(req.getToken());
        if (googleId == null) return null;

        // Try find by email first
        Optional<User> existingByEmail = userRepository.findByEmail(req.getEmail());
        if (existingByEmail.isPresent()) return existingByEmail.get();

        // Create new user using your existing User POJO
        User u = new User();
        u.setEmail(req.getEmail());
        u.setFirstName(req.getFirstName());
        u.setLastName(req.getLastName());
        u.setPhone(null);
        u.setRole(null);
        u.setPassword("oauth-" + req.getEmail()); 
        // Note: your BaseEntity likely sets id and timestamps
        return userRepository.save(u);
    }
}
