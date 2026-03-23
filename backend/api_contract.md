# E-commerce REST API Contracts

Base URL: `/api/v1`

## 1. Authentication
*   `POST /auth/register`: Register a new user. Body: `{name, email, password}` -> Response: `{token, user}`
*   `POST /auth/login`: Login user. Body: `{email, password}` -> Response: `{token, user}`
*   `GET /auth/me`: Get current user info (requires Auth header).

## 2. Products
*   `GET /products`: List all products. Support query params `?search=xyz`
*   `GET /products/:id`: Get product details.
*   `POST /products`: Add new product (Admin only). Body: `{name, description, price, stock, image_url}`

## 3. Cart
*   `GET /cart`: Get user's active cart items (requires Auth header).
*   `POST /cart/items`: Add item to cart. Body: `{product_id, quantity}` (requires Auth header).
*   `PUT /cart/items/:item_id`: Update quantity. Body: `{quantity}` (requires Auth header).
*   `DELETE /cart/items/:item_id`: Remove item from cart.
*   `DELETE /cart`: Clear the entire cart.

## 4. Orders & Checkout
*   `POST /orders/checkout`: Convert user's cart into an order. Body: `{payment_method: "mock"}` -> Response: `{order_id, total, status}` (requires Auth header).
*   `GET /orders`: List user's orders (requires Auth header).
*   `GET /orders/:id`: Get order details.
