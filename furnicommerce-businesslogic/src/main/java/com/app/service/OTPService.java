package com.app.service;

import com.app.dao.OTPRepository;
import com.app.dao.UserRepository;
import com.app.entity.OTP;
import com.app.pojos.Role;
import com.app.pojos.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class OTPService {
    
    @Autowired
    private OTPRepository otpRepository;

    @Autowired
    private UserRepository userRepository;

    public boolean sendOtp(String phone) {
        String code = String.format("%06d", new Random().nextInt(999999));
        OTP otp = otpRepository.findByPhone(phone).orElse(new OTP());
        otp.setPhone(phone);
        otp.setOtpCode(code);
        otp.setCreatedAt(LocalDateTime.now());
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        otp.setAttempts(0);
        otp.setVerified(false);
        otpRepository.save(otp);

        // DEV ONLY
        System.out.println("DEV OTP for " + phone + " : " + code);
        return true;
    }

    public User verifyOtp(String phone, String code) {

        code = code.trim(); // 
        Optional<OTP> o = otpRepository.findByPhone(phone);
        if (!o.isPresent()) return null;
        OTP otp = o.get();

        // Expiry check FIRST
        if (otp.getExpiresAt().isBefore(LocalDateTime.now())) {
            return null;
        }
        // Already verified (optional behavior)
        if (otp.getVerified()) {
            return userRepository.findByPhone(phone).orElse(null);
        }
        // OTP mismatch
        if (!otp.getOtpCode().equals(code)) {
            otp.setAttempts(otp.getAttempts() + 1);
            otpRepository.save(otp);
            return null;
        }
        // SUCCESS
        otp.setVerified(true);
        otpRepository.save(otp);
        User user = userRepository.findByPhone(phone).orElseGet(() -> {
            User nu = new User();
            nu.setPhone(phone);
            nu.setEmail("phone-" + phone + "@otp.local");
            nu.setFirstName("User");
            nu.setLastName("OTP");
            nu.setPassword("otp-" + phone); // ❗ dev-only
            // allow only customer to login via otp
            nu.setRole(Role.CUSTOMER);
            return userRepository.save(nu);
        });
        
        if (user.getRole() == null) {
        	user.setRole(Role.CUSTOMER);
            userRepository.save(user);
        }

        return user;
    }

}
