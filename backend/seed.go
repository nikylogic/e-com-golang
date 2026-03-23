//go:build ignore

package main

import (
	"log"
	
	"ecom-backend/internal/database"
	"ecom-backend/internal/models"
	
	"github.com/joho/godotenv"
)

func main() {
	godotenv.Load()
	database.Connect()

	products := []models.Product{
		{
			Name:        "Premium Wireless Headphones",
			Description: "Experience immersive sound with active noise cancellation and 40-hour battery life.",
			Price:       299.99,
			Stock:       50,
			ImageURL:    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
		},
		{
			Name:        "Minimalist Smartwatch",
			Description: "Track your health and stay connected with this elegant titanium smartwatch.",
			Price:       349.50,
			Stock:       30,
			ImageURL:    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
		},
		{
			Name:        "Ergonomic Office Chair",
			Description: "Fully adjustable lumbar support for the ultimate comfortable work experience.",
			Price:       450.00,
			Stock:       15,
			ImageURL:    "https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800&q=80",
		},
		{
			Name:        "Mechanical Keyboard Pro",
			Description: "Customizable RGB with tactile switches tailored for developers and gamers.",
			Price:       129.99,
			Stock:       100,
			ImageURL:    "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80",
		},
		{
			Name:        "4K Ultralight Drone",
			Description: "Capture stunning aerial footage with 3-axis stabilization and smart tracking.",
			Price:       899.00,
			Stock:       5,
			ImageURL:    "https://images.unsplash.com/photo-1507580461415-9a72661ab22d?w=800&q=80",
		},
		{
			Name:        "Smart Coffee Maker",
			Description: "Wake up to perfectly brewed coffee controlled via your smartphone.",
			Price:       159.00,
			Stock:       0, // Out of stock example
			ImageURL:    "https://images.unsplash.com/photo-1495474472204-518605ec3ac6?w=800&q=80",
		},
	}

	for _, p := range products {
		var existing models.Product
		if err := database.DB.Where("name = ?", p.Name).First(&existing).Error; err != nil {
			database.DB.Create(&p)
		}
	}

	log.Println("Database seeded successfully with premium products!")
}
