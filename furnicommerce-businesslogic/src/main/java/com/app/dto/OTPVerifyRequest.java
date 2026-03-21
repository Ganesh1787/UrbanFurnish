package com.app.dto;

public class OTPVerifyRequest {
    private String phone;
    private String otp;
    public OTPVerifyRequest() {}
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getOtp() { return otp; }
    public void setOtp(String otp) { this.otp = otp; }
}
