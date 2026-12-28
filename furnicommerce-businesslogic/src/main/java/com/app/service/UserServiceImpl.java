package com.app.service;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.app.dao.AddressRepository;
import com.app.dao.CategoryRepository;
import com.app.dao.OrdersRepository;
import com.app.dao.SupplierRepository;
import com.app.dao.UserRepository;
import com.app.dto.LoginRequest;
import com.app.dto.SignupRequest;
import com.app.dto.UserDTO;
import com.app.pojos.Address;
import com.app.pojos.Category;
import com.app.pojos.Orders;
import com.app.pojos.Role;
import com.app.pojos.Supplier;
import com.app.pojos.User;


@Service
@Transactional
public class UserServiceImpl implements IUserServices {
	private static final String BCRYPT_PREFIX = "{bcrypt}";
	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder(12);
	private final String dummyPasswordHash = passwordEncoder.encode(UUID.randomUUID().toString());

	@Autowired
	private UserRepository userRepo;
	
	@Autowired
	private AddressRepository addressrepo;
	
	@Autowired
	private CategoryRepository cateRepo;
	
	@Autowired
	private SupplierRepository supRepo;
	
	@Autowired
	private OrdersRepository orderRepo;

	@Override
	public User authenticateUser(LoginRequest loginRequest) {
		String email = loginRequest.getEmail();
		String password = loginRequest.getPassword();
		if (email == null || email.length() > 254 || !isSupportedPassword(password)) {
			throw invalidCredentials();
		}
		User user = userRepo.findByEmailIgnoreCase(email.trim()).orElse(null);
		if (!matchesPassword(user, password)) {
			throw invalidCredentials();
		}
		String storedPassword = user.getPassword();
		if (!storedPassword.startsWith(BCRYPT_PREFIX)
				&& userRepo.replacePassword(user.getId(), storedPassword, encodePassword(password)) != 1) {
			throw invalidCredentials();
		}
		return user;
	}

	@Transactional(readOnly = true)
	public User findSessionUser(Integer userId) {
		return userId == null ? null : userRepo.findById(userId).orElse(null);
	}

	private boolean matchesPassword(User user, String password) {
		String stored = user == null || user.getRole() == null ? null : user.getPassword();
		if (stored != null && stored.startsWith(BCRYPT_PREFIX)) {
			return passwordEncoder.matches(password, stored.substring(BCRYPT_PREFIX.length()));
		}
		passwordEncoder.matches(password, dummyPasswordHash);
		return stored != null && stored.length() <= 20
				&& !stored.equals("oauth-" + user.getEmail())
				&& !stored.equals("otp-" + user.getPhone())
				&& (stored.equals(password) || stored.equals(password.trim()));
	}

	private ResponseStatusException invalidCredentials() {
		return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
	}

	private boolean isSupportedPassword(String password) {
		return password != null && !password.trim().isEmpty() && password.length() <= 72
				&& password.getBytes(StandardCharsets.UTF_8).length <= 72;
	}

	private String encodePassword(String password) {
		return BCRYPT_PREFIX + passwordEncoder.encode(password);
	}

	private String encodeNewPassword(String password) {
		if (!isSupportedPassword(password) || password.length() < 8) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use at least 8 characters and at most 72 bytes");
		}
		return encodePassword(password);
	}
	@Override
    public List<Integer> findcount() {
        List<Integer>mylist=new ArrayList<>();
        Integer supplier = userRepo.findAllcountSupplier();
        Integer customer = userRepo.findAllcountCustomer();
        Integer delivery_boy= userRepo.findAllcountDeliveryBoy();
        Integer pendingOrders= userRepo.findAllcountPendingOrders();
        Integer deliveredOrders= userRepo.findAllcountDeliveredOrders();

        mylist.add(supplier);
        mylist.add(customer);
        mylist.add(delivery_boy);
        mylist.add(pendingOrders);
        mylist.add(deliveredOrders);
        System.out.println("-------------------");

        System.out.println(supplier +"  --Supplier---customer count -- "+customer);
        return mylist;

    }
	@Override
	public String createAccount(SignupRequest request, Role role) {
		createUserWithAddress(request, role);
		return "SignUp successfully";
	}

	private User createUserWithAddress(SignupRequest request, Role role) {
		User user = new User(request.getFirstName().trim(), request.getLastName().trim(),
				request.getEmail().trim().toLowerCase(Locale.ROOT), encodeNewPassword(request.getPassword()),
				role, request.getPhone());
		try {
			userRepo.saveAndFlush(user);
		} catch (DataIntegrityViolationException e) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This account could not be created", e);
		}
		Address add = new Address();
		add.setCity("Pune");
		add.setState("Maharashtra");
		add.setCurrentUser(user);
		addressrepo.save(add);
		return user;
	}
	
	@Override
	public UserDTO editProfile(int userId, UserDTO userDTO) {
		User user = userRepo.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
		user.setFirstName(userDTO.getFirstName().trim());
		user.setLastName(userDTO.getLastName().trim());
		user.setPhone(userDTO.getPhone());
		return UserDTO.from(user);
	}
	
	@Override
	public void changePassword(int userId, String currentPassword, String newPassword) {
		User user = userRepo.findById(userId).orElse(null);
		if (!isSupportedPassword(currentPassword) || !matchesPassword(user, currentPassword)) {
			throw invalidCredentials();
		}
		if (userRepo.replacePassword(userId, user.getPassword(), encodeNewPassword(newPassword)) != 1) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "The password has already changed");
		}
	}
	
	@Override
	public Address getAddress(int userId) {
		return addressrepo.findById(userId).get();
	}
	
	@Override
	public String editAddress(int userId, Address address) {
		Address add = addressrepo.findById(userId).get();
		System.out.println("address : "+add);
		if(add != null) {
		add.setArea(address.getArea());
		add.setCity(address.getCity());
		add.setFlatNo(address.getFlatNo());
		add.setPinCode(address.getPinCode());
		add.setSocietyName(address.getSocietyName());
		add.setState(address.getState());
		}
		return "Address Changed successfully";
	}
	
	@Override
	@Transactional(readOnly = true)
	public List<UserDTO> getUsersByRole(Role role) {
		return userRepo.findByRole(role).stream().map(UserDTO::from).collect(Collectors.toList());
	}
	
	@Override
	public int addSupplierAccount(String categoryName, SignupRequest request) {
		User u = createUserWithAddress(request, Role.SUPPLIER);
		
		Category c = new Category();
		c.setCategoryName(categoryName);
		Category cat = cateRepo.save(c);
		
		Supplier supp = new Supplier();
		supp.setCurrentUser(u);
		supp.setSupplierCategory(cat);
		supRepo.save(supp);
		return supp.getCurrentUser().getId();
	}
	
	@Override
	public Address getAddressDetails(int orderId) {
		Orders od = orderRepo.findById(orderId).get();
		User u = od.getSelectedCustomer();		
		return addressrepo.findById(u.getId()).get();
	}
	
	@Override
	public User getUserDetails(int oId) {
		Orders o = orderRepo.findById(oId).get();
		System.out.println("User : "+o.getSelectedCustomer());
		return o.getSelectedCustomer();
	}
	@Override
    public String deleteSupplierAccount(int id) {
        userRepo.deleteById(id);
        return "Supplier removed";
    }
	@Override
    public String deleteDelBoy(int id) {
        userRepo.deleteById(id);
        return "Delivery Boy Removed";
    }
}
