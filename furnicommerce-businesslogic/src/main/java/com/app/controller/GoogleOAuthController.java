package com.app.controller;

import com.app.dto.GoogleOAuthRequest;
import com.app.pojos.User;
import com.app.service.GoogleOAuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/customers/oauth")
public class GoogleOAuthController {

    @Autowired
    private GoogleOAuthService googleOAuthService;

    @PostMapping("/google")
    public ResponseEntity<?> loginWithGoogle(@RequestBody GoogleOAuthRequest req) {
        User u = googleOAuthService.handleGoogleLogin(req);
        if (u == null) return ResponseEntity.status(400).body("Invalid token");
        return ResponseEntity.ok(u);
    }
}
