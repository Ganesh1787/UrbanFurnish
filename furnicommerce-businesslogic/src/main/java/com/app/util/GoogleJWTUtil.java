package com.app.util;

public class GoogleJWTUtil {

    // Minimal stub - replace with real JWT verification
    public static String verifyAndGetSub(String token) {
        if (token == null || token.trim().isEmpty()) return null;
        // In production use Google's tokeninfo or Google API client to verify
        // Here we simply return a fake id derived from token
        return "google-" + Math.abs(token.hashCode());
    }
}
