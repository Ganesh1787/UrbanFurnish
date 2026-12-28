package com.app.dao;

import java.util.List;
import java.util.Optional;

import javax.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.app.pojos.Category;
import com.app.pojos.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Integer> {
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select p from Product p where p.id = :productId")
	Optional<Product> findForCartUpdate(@Param("productId") int productId);

	@Query("select p from Product p join fetch p.selectedCategory where p.selectedCategory.id=:cId")
	List<Product> getAllProduct(@Param("cId")int cId);
	
	@Query("select p from Product p join fetch p.selectedCategory where p.selectedCategory.id=:cId order by p.finalPrice")
	List<Product> getAllProductlowtohigh(@Param("cId")int cId);
	
	@Query("select p from Product p join fetch p.selectedCategory where p.selectedCategory.id=:cId order by p.finalPrice desc")
	List<Product> getAllProducthightolow(@Param("cId")int cId);

	@Query("select p from Product p join fetch p.selectedCategory where p.productName LIKE :pName%")
	List<Product> getProductListByName(@Param("pName")String pName);
	
	Product findByProductName(String productName);
	
	List<Product> findBySelectedCategory(Category c);

}
