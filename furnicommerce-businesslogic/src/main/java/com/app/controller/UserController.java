package com.app.controller;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import javax.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.app.dto.LoginRequest;
import com.app.dto.PasswordChangeRequest;
import com.app.dto.ResponseDTO;
import com.app.dto.SignupRequest;
import com.app.dto.UserDTO;
import com.app.pojos.Address;
import com.app.pojos.Role;
import com.app.pojos.User;
import com.app.service.UserServiceImpl;

@RestController
@RequestMapping("/customers")
@CrossOrigin(origins = "${URBANFURNISH_WEB_ORIGIN:http://localhost:3000}", allowCredentials = "true")
public class UserController {
	private static final String SESSION_USER_ID = "authenticatedUserId";

	@Autowired
	private UserServiceImpl userService;
	
	@PostMapping("/login")
	public ResponseDTO<UserDTO> authenticateUser(@RequestBody LoginRequest loginRequest, HttpServletRequest request) {
		User user = userService.authenticateUser(loginRequest);
		invalidateSession(request);
		request.getSession().setAttribute(SESSION_USER_ID, user.getId());
		return new ResponseDTO<>(HttpStatus.OK, "Signed in", accountDetails(user));
	}

	@GetMapping("/session")
	public ResponseEntity<ResponseDTO<UserDTO>> getSession(HttpServletRequest request) {
		UserDTO account = accountDetails(requireSignedInUser(request));
		return ResponseEntity.ok().cacheControl(CacheControl.noStore())
				.body(new ResponseDTO<>(HttpStatus.OK, "Signed in", account));
	}

	@DeleteMapping("/session")
	public ResponseEntity<Void> logout(HttpServletRequest request) {
		invalidateSession(request);
		return ResponseEntity.noContent().build();
	}

	private void invalidateSession(HttpServletRequest request) {
		HttpSession session = request.getSession(false);
		if (session != null) {
			session.invalidate();
		}
	}

	private User requireSignedInUser(HttpServletRequest request) {
		HttpSession session = request.getSession(false);
		Integer userId = session == null ? null : (Integer) session.getAttribute(SESSION_USER_ID);
		User user = userService.findSessionUser(userId);
		if (user == null || user.getRole() == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sign in first");
		}
		return user;
	}

	private void requireAdministrator(HttpServletRequest request) {
		if (requireSignedInUser(request).getRole() != Role.ADMIN) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access is required");
		}
	}

	private UserDTO accountDetails(User user) {
		return new UserDTO(user.getId(), user.getFirstName(), user.getLastName(),
				user.getEmail(), user.getPhone(), user.getRole());
	}
	
	@PostMapping("/signup")
	public ResponseDTO<String> createAccount(@Valid @RequestBody SignupRequest account) {
		return new ResponseDTO<>(HttpStatus.OK, "User added", userService.createAccount(account, Role.CUSTOMER));
	}

	@PostMapping("/signup/delivery")
	public ResponseDTO<String> addDeliveryAccount(@Valid @RequestBody SignupRequest account, HttpServletRequest request) {
		requireAdministrator(request);
		return new ResponseDTO<>(HttpStatus.OK, "Delivery account added", userService.createAccount(account, Role.DELIVERY_BOY));
	}
	
	@PutMapping("/signup/{categoryName}")
	public ResponseDTO<Integer> addSupplierAccount(@PathVariable String categoryName,
			@Valid @RequestBody SignupRequest account, HttpServletRequest request) {
		requireAdministrator(request);
		return new ResponseDTO<>(HttpStatus.OK, "Supplier added", userService.addSupplierAccount(categoryName, account));
	}
	
	@PutMapping("/edit-profile/{userId}")
	public ResponseDTO<?> editProfile(@PathVariable int userId,@RequestBody UserDTO userDTO){
		System.out.println("in editProfile: "+userDTO);
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "Edit User Success", userService.editProfile(userId, userDTO));
		}catch (RuntimeException e) {
			System.out.println("err in editProfile : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "Edit User Failed", null);
		}
	}
	
	@PutMapping("/password")
	public ResponseEntity<Void> changePassword(@RequestBody PasswordChangeRequest passwords, HttpServletRequest request) {
		User user = requireSignedInUser(request);
		userService.changePassword(user.getId(), passwords.getCurrentPassword(), passwords.getNewPassword());
		invalidateSession(request);
		return ResponseEntity.noContent().build();
	}
	
	@GetMapping("/address/{userId}")
	public ResponseDTO<?> getAddress(@PathVariable int userId){
		System.out.println("in userId: "+userId);
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "Address Added", userService.getAddress(userId));
		}catch (RuntimeException e) {
			System.out.println("err in userId : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "Address Not Added", null);
		}
	}
	
	@PutMapping("/address/{userId}")
	public ResponseDTO<?> editAddress(@PathVariable int userId,@RequestBody Address address){
		System.out.println("in editAddress: "+userId + "Address : "+address);
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "Address Changed successfully", userService.editAddress(userId, address));
		}catch (RuntimeException e) {
			System.out.println("err in editAddress : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "Address Changed Failed", null);
		}
	}
	
	@GetMapping("/supplierlist")
	public ResponseDTO<?> getSupplierList(){
		System.out.println("in getSupplierList");
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "Supplier List added successfully", userService.getAllSupplier());
		}catch (RuntimeException e) {
			System.out.println("err in getSupplierList : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "Supplier List Not Added", null);
		}
	}
	
	@GetMapping("/deliveryboylist")
	public ResponseDTO<?> getDeliveryBoyList(){
		System.out.println("in getDeliveryBoyList");
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "DeliveryBoy List added successfully", userService.getAllDeliveryBoy());
		}catch (RuntimeException e) {
			System.out.println("err in getDeliveryBoyList : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "DeliveryBoy List Not Added", null);
		}
	}
	
	@GetMapping("/addressdetails/{orderId}")
	public ResponseDTO<?> getAddressDetails(@PathVariable int orderId){
		System.out.println("in getAddressDetails: "+orderId);
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "Address Added", userService.getAddressDetails(orderId));
		}catch (RuntimeException e) {
			System.out.println("err in getAddressDetails : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "Address Not Added", null);
		}
	}
	
	@GetMapping("/getuser/{orderId}")
	public ResponseDTO<?> getUserDetails(@PathVariable int orderId){
		System.out.println("in getUserDetails: "+orderId);
		try {	
			return new ResponseDTO<>(HttpStatus.OK, "User Added", userService.getUserDetails(orderId));
		}catch (RuntimeException e) {
			System.out.println("err in getUserDetails : "+e);
			return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "User Not Added", null);
		}
	}
	@PostMapping("/getcount")
    public ResponseDTO<?> findCount(){
        System.out.println("in Admin Controller find count method");
        try {
            return new ResponseDTO<>(HttpStatus.OK, "Count retrieved", userService.findcount());
        }catch (RuntimeException e) {
            System.out.println("err in findcount : "+e);
            return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "Error Retrieving count", null);
        }
    }
	
	//delete supplier
	@DeleteMapping("/{id}")
    public ResponseDTO<?> deleteSupplierAccount(@PathVariable int id){
        System.out.println("in deleteSupplierAccount: "+id);
        try {
            return new ResponseDTO<>(HttpStatus.OK, "User deleted", userService.deleteSupplierAccount(id));
        }catch (RuntimeException e) {
            System.out.println("err in addSupplierAccount : "+e);
            return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "User Not deleted", null);
        }
    }
	// delete deleveryboy
	@DeleteMapping("/delBoy/{id}")
    public ResponseDTO<?> deleteDelBoy(@PathVariable int id){
        System.out.println("in deleteDelBoyMethod: "+id);
        try {
            return new ResponseDTO<>(HttpStatus.OK, "User deleted", userService.deleteDelBoy(id));
        }catch (RuntimeException e) {
            System.out.println("err in addSupplierAccount : "+e);
            return new ResponseDTO<>(HttpStatus.INTERNAL_SERVER_ERROR, "User Not deleted", null);
        }
    }

}
