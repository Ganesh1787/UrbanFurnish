package com.app.service;


import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.app.dao.CartRepository;
import com.app.dao.CategoryRepository;
import com.app.dao.OrderAddressRepository;
import com.app.dao.OrdersDetailsRepository;
import com.app.dao.OrdersRepository;
import com.app.dao.PaymentRepository;
import com.app.dao.ProductRepository;
import com.app.dao.UserRepository;
import com.app.dto.PaymentDTO;
import com.app.pojos.Cart;
import com.app.pojos.Category;
import com.app.pojos.OrderAddress;
import com.app.pojos.OrderDetails;
import com.app.pojos.OrderStatus;
import com.app.pojos.Orders;
import com.app.pojos.Payment;
import com.app.pojos.PaymentStatus;
import com.app.pojos.PaymentType;
import com.app.pojos.Product;
import com.app.pojos.Role;
import com.app.pojos.User;

@Service
@Transactional
public class CustomerServiceImpl implements ICustomerServices {

	@Autowired
	private ProductRepository productRepo;
	
	@Autowired
	private CartRepository cartRepo;
	
	@Autowired
	private UserRepository userRepo;
	
	@Autowired
	private OrdersRepository ordersrepo;
	
	@Autowired
	private OrdersDetailsRepository ordersDetailsRepo;
	
	@Autowired
	private PaymentRepository paymentRepo;
	
	@Autowired
	private CategoryRepository catRepo;
	
	@Autowired
	private OrderAddressRepository orderAddressRepo;
	private static int deliveryBoyId;
	
	@Override
	public List<Product> getAllProduct(int categoryId) {
		List<Product> list = productRepo.getAllProduct(categoryId);
		List<Product> lt = new ArrayList<Product>();
		int index = 0;
		for(index = 0; index < list.size(); index++) {
			Product p = list.get(index);
			if(p.getQty() > 0)
				lt.add(p);
		}
		return lt;
	}
	
	@Override
	public List<Product> getAllProductlowtohigh(int categoryId) {
		List<Product> list = productRepo.getAllProductlowtohigh(categoryId);
		List<Product> lt = new ArrayList<Product>();
		int index = 0;
		for(index = 0; index < list.size(); index++) {
			Product p = list.get(index);
			if(p.getQty() > 0)
				lt.add(p);
		}
		return lt;
	}
	
	@Override
	public List<Product> getAllProducthightolow(int categoryId) {
		List<Product> list = productRepo.getAllProducthightolow(categoryId);
		List<Product> lt = new ArrayList<Product>();
		int index = 0;
		for(index = 0; index < list.size(); index++) {
			Product p = list.get(index);
			if(p.getQty() > 0)
				lt.add(p);
		}
		return lt;
	}
	
	@Override
	public Product getProductById(int productId) {
		Product p = productRepo.findById(productId).get();
		return p;
	}
	
	@Override
	public String addProductToCart(int userId, int productId) {
		// Serialize adds for the same product, including when no cart row exists yet.
		Product product = productRepo.findForCartUpdate(productId)
				.orElseThrow(() -> new IllegalArgumentException("Product not found"));
		Cart cart = cartRepo.findFirstByUserIdAndProductIdOrderByIdAsc(userId, productId);
		if (cart == null) {
			cartRepo.save(new Cart(productId, product.getProductName(), product.getDescription(),
					product.getRating(), product.getPrice(), product.getDiscount(),
					product.getFinalPrice(), 1, userId));
		} else {
			cart.setQty(cart.getQty() + 1);
		}
		return "!!! Items Added to Cart !!!";
	}
	
	@Override
	public List<Cart> getCartByuserId(int userId) {
		return cartRepo.getCartByuserId(userId);
	}
	
	@Override
	public Double getCartTotalAmt(int userId) {
		List<Cart> c = cartRepo.getCartByuserId(userId);
		double amt = 0;
		for (Cart cart : c) {
			amt = amt  + cart.getFinalPrice() * cart.getQty();
		}
		return amt;
	}
	 
	@Override
	public Double getCartTotalSavingAmt(int userId) {
		List<Cart> c = cartRepo.getCartByuserId(userId);
		double famt = 0, tamt = 0;
		for (Cart cart : c) {
			famt = famt + cart.getFinalPrice() * cart.getQty();
			tamt = tamt + cart.getPrice() * cart.getQty();
		}
		return (tamt - famt);
	}
	
	@Override
	public String deleteItemFromCart(int cartId) {
		cartRepo.deleteById(cartId);
		return "Items Deleted from Cart";
	}
	
	@Override
	public List<Product> getProductListByName(String productName) {
		List<Product> list = productRepo.getProductListByName(productName);
		List<Product> lt = new ArrayList<Product>();
		int index = 0;
		for(index = 0; index < list.size(); index++) {
			Product p = list.get(index);
			if(p.getQty() > 0)
				lt.add(p);
		}
		return lt;
	}
	public int addOrder(int userId, double totalPrice) {
		Orders order = new Orders();
		order.setDeliveryDate(LocalDate.now().plusDays(3));
		order.setOrderDeliveryStatus(OrderStatus.PENDING);
		order.setOrderDate(LocalDate.now());
		order.setTotalPrice(totalPrice);	
		order.setSelectedCustomer(userRepo.findById(userId).get());
		 List<Integer> list = userRepo.getAllDeliveryBoy(Role.DELIVERY_BOY);
		Random r = new Random();
		CustomerServiceImpl.deliveryBoyId = list.get(r.nextInt(list.size()));
		if(CustomerServiceImpl.deliveryBoyId == 0 )
			CustomerServiceImpl.deliveryBoyId = 1;
		System.out.println(CustomerServiceImpl.deliveryBoyId);
		order.setSelectedDeliveryBoy(userRepo.findById(CustomerServiceImpl.deliveryBoyId).get());	
		return ordersrepo.save(order).getId();
	}
	
	@Override
	public int addOrdersDetails(int userId, int orderId) {
		Orders orders = ordersrepo.findById(orderId).get();
		User user = userRepo.findById(userId).get();
		List<Cart> items = cartRepo.getCartByuserId(userId);
		for (Cart cart : items) {
			Product p = productRepo.findByProductName(cart.getProductName());
			int qty = p.getQty() - cart.getQty();
			p.setQty(qty);
			OrderDetails od = new OrderDetails();
			od.setFinalPrice(cart.getFinalPrice());
			
			od.setProductName(cart.getProductName());
			od.setQty(cart.getQty());
			od.setSelectedOrder(orders);
			od.setSelectedUser(user);
			ordersDetailsRepo.save(od);
		}
		
		cartRepo.deleteByUserId(userId);
		return CustomerServiceImpl.deliveryBoyId;
	}
	
	@Override
	public String addPayment(PaymentDTO paymentDTO) {
		Payment payment = new Payment();
		payment.setPaymentDate(LocalDate.now());
		payment.setPaymentStatus(PaymentStatus.PAID);
		if(paymentDTO.getPaymentType().equals("CREDIT"))
			payment.setPaymentType(PaymentType.CREDIT);
		if(paymentDTO.getPaymentType().equals("DEBIT"))
			payment.setPaymentType(PaymentType.DEBIT);
		User d = userRepo.findById(paymentDTO.getDeliveryBoyId()).get();
		Orders o = ordersrepo.findById(paymentDTO.getOrderId()).get();
		payment.setSelectedDeliveryBoyForPayment(d);
		payment.setSelectedOrder(o);
		paymentRepo.save(payment);
		return "Payment Done";
	}
	
	@Override
	public List<Orders> getOrdersList(int userId) {
		
		return ordersrepo.findByselectedCustomer(userRepo.findById(userId).get());
	}
	
	@Override
	public List<OrderDetails> getOrdersDetailsList(int orderId) {
		List<OrderDetails> list = ordersDetailsRepo.findBySelectedOrder(ordersrepo.findById(orderId).get());
		System.out.println("list : "+ list);
		return list;
	}

	public void requireOrderAccess(int orderId, User user) {
		if (user.getRole() == Role.ADMIN) return;
		Orders order = ordersrepo.findById(orderId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		boolean customer = user.getRole() == Role.CUSTOMER && user.getId().equals(order.getSelectedCustomer().getId());
		boolean delivery = user.getRole() == Role.DELIVERY_BOY && user.getId().equals(order.getSelectedDeliveryBoy().getId());
		if (!customer && !delivery) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access is not allowed");
	}
	
	@Override
	public List<Orders> getOrdersListForDBoy(int deliveryBoyId) {
		return ordersrepo.findBySelectedDeliveryBoy(userRepo.findById(deliveryBoyId).get());
	}
	
	@Override
	public String deliveredOrder(int orderId) {
		Orders o = ordersrepo.findById(orderId).get();
		o.setOrderDeliveryStatus(OrderStatus.DELIVERED);
		o.setDeliveryDate(LocalDate.now());
		return "Order delivered";
	}
	
	@Override
	public List<Orders> getAllOrderList() {		
		return ordersrepo.findAll();
	}
	
	@Override
	public List<Category> getAllCategoryList() {
		return catRepo.findAll();
	}
	
	@Override
	public List<Product> getProductsForHomePage() {
		List<Product> list = productRepo.findAll();
		
		List<Product> lt = new ArrayList<Product>();
		int index = 0;
		for(index = 0; index < list.size(); index++) {
			Product p = list.get(index);
			if(p.getDiscount() >= 20)
				lt.add(p);
		}
		return lt;
	}
	
	@Override
	public int addOrderAddress(OrderAddress oa) {
		return orderAddressRepo.save(oa).getId();
	}
	
	@Override
	public String addOrderIdtoOrderAddress(int aId, int oId) {
		OrderAddress ao = orderAddressRepo.findById(aId).get();
		ao.setOrderId(oId);
		return "Done";
	}
	
	@Override
	public OrderAddress getOrderAddress(int oId) {
		
		return orderAddressRepo.findByOrderId(oId);
	}
}
