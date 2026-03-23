package handlers

import (
	"net/http"

	"ecom-backend/internal/database"
	"ecom-backend/internal/models"

	"github.com/gin-gonic/gin"
)

func getOrCreateCart(userID uint) (models.Cart, error) {
	var cart models.Cart
	if err := database.DB.Preload("Items.Product").Where("user_id = ?", userID).First(&cart).Error; err != nil {
		cart = models.Cart{UserID: userID}
		if createErr := database.DB.Create(&cart).Error; createErr != nil {
			return cart, createErr
		}
	}
	return cart, nil
}

func GetCart(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	cart, err := getOrCreateCart(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch cart"})
		return
	}
	c.JSON(http.StatusOK, cart)
}

type AddToCartInput struct {
	ProductID uint `json:"product_id" binding:"required"`
	Quantity  int  `json:"quantity" binding:"required,min=1"`
}

func AddToCart(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	var input AddToCartInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	cart, err := getOrCreateCart(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get cart"})
		return
	}

	// Check if product exists
	var product models.Product
	if err := database.DB.First(&product, input.ProductID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Product not found"})
		return
	}

	// Add or update cart item
	var item models.CartItem
	if err := database.DB.Where("cart_id = ? AND product_id = ?", cart.ID, input.ProductID).First(&item).Error; err == nil {
		item.Quantity += input.Quantity
		database.DB.Save(&item)
	} else {
		item = models.CartItem{
			CartID:    cart.ID,
			ProductID: input.ProductID,
			Quantity:  input.Quantity,
		}
		database.DB.Create(&item)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Item added to cart", "cart_id": cart.ID})
}

func RemoveFromCart(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	itemID := c.Param("id")

	cart, err := getOrCreateCart(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get cart"})
		return
	}

	if err := database.DB.Where("id = ? AND cart_id = ?", itemID, cart.ID).Delete(&models.CartItem{}).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to remove item"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Item removed"})
}
