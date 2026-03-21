package com.app.controller;

import com.app.dto.OTPSendRequest;
import com.app.dto.OTPVerifyRequest;
import com.app.dto.UserDTO;
import com.app.pojos.Role;
import com.app.pojos.User;
import com.app.service.OTPService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/customers/otp")
@CrossOrigin
public class OTPController {

    @Autowired
    private OTPService otpService;

    @PostMapping("/send")
    public ResponseEntity<?> sendOtp(@RequestBody OTPSendRequest req) {
        boolean ok = otpService.sendOtp(req.getPhone());
        if (!ok) return ResponseEntity.status(500).body("Failed to send OTP");
        return ResponseEntity.ok("OTP sent");
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyOtp(@RequestBody OTPVerifyRequest req) {

        User u = otpService.verifyOtp(req.getPhone(), req.getOtp());
        if (u == null)
            return ResponseEntity.status(400).body("Invalid or expired OTP");

        UserDTO dto = new UserDTO(
        	    u.getId(),
        	    u.getFirstName(),
        	    u.getLastName(),
        	    u.getEmail(),
        	    u.getPhone(),
        	    Role.CUSTOMER   
        	);
         
        return ResponseEntity.ok(dto);
        
    }

}
