package handlers

import (
	"log"
	"net/http"

	"ecom-backend/internal/database"
	"ecom-backend/internal/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm/clause"
)

type CheckoutInput struct {
	PaymentMethod string `json:"payment_method" binding:"required"` // e.g., "mock"
}

func Checkout(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	var input CheckoutInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	cart, err := getOrCreateCart(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to access cart"})
		return
	}

	if len(cart.Items) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Cart is empty"})
		return
	}

	// Calculate total and create order
	tx := database.DB.Begin()

	var totalAmount float64
	var orderItems []models.OrderItem

	for _, item := range cart.Items {
		var product models.Product
		// Acquire a pessimistic lock on the row before reading/modifying stock
		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).First(&product, item.ProductID).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Product no longer exists"})
			return
		}

		if product.Stock < item.Quantity {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Not enough stock for " + product.Name})
			return
		}

		// Mock payment logic (approve automatically)
		if input.PaymentMethod != "mock" {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Only mock payment is supported currently"})
			return
		}

		// Deduct stock
		product.Stock -= item.Quantity
		tx.Save(&product)

		totalAmount += product.Price * float64(item.Quantity)
		orderItems = append(orderItems, models.OrderItem{
			ProductID:       product.ID,
			Quantity:        item.Quantity,
			PriceAtPurchase: product.Price,
		})
	}

	order := models.Order{
		UserID:      userID,
		TotalAmount: totalAmount,
		Status:      "paid", // Mock payment success
		OrderItems:  orderItems,
	}

	if err := tx.Create(&order).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create order"})
		return
	}

	// Clear the cart
	if err := tx.Where("cart_id = ?", cart.ID).Delete(&models.CartItem{}).Error; err != nil {
		log.Printf("Warning: Failed to clear cart items: %v", err)
	}

	tx.Commit()

	c.JSON(http.StatusCreated, gin.H{"message": "Order placed successfully", "order": order})
}

func GetOrders(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	var orders []models.Order

	if err := database.DB.Preload("OrderItems.Product").Where("user_id = ?", userID).Find(&orders).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}

func GetOrder(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	orderID := c.Param("id")
	var order models.Order

	if err := database.DB.Preload("OrderItems.Product").Where("id = ? AND user_id = ?", orderID, userID).First(&order).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	c.JSON(http.StatusOK, order)
}
