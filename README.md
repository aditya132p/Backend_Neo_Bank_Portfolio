# Neo Bank Backend API

A comprehensive banking backend API built with Node.js, Express, and PostgreSQL (hosted on Neon). This API provides complete stock trading functionality including user management, portfolio tracking, and transaction processing.

## 🚀 Features

- **User Management**: Registration, authentication, and user profile management
- **Stock Trading**: Buy and sell stocks with real-time price integration
- **Portfolio Management**: Track holdings, calculate profits/losses, and view investment summaries
- **Transaction History**: Complete audit trail of all trading activities
- **Real-time Stock Prices**: Integration with external price services
- **Secure Authentication**: Password hashing and middleware-based auth
- **Database Integration**: PostgreSQL with Neon cloud hosting
- **RESTful API**: Well-structured endpoints with consistent response formats

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL (Neon Cloud)
- **Authentication**: bcrypt for password hashing
- **Environment**: dotenv for configuration
- **Development**: nodemon for hot reloading

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- PostgreSQL database (Neon account recommended)
- Git

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/neo-bank-backend.git
   cd neo-bank-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   - Copy `.env.example` to `.env`
   - Configure your database connection:
     ```env
     DATABASE_URL='your-neon-postgresql-connection-string'
     backend_port=5000
     ```

4. **Database Initialization**
   ```bash
   node src/db/init.js
   ```

5. **Start the server**
   ```bash
   npm start
   ```

The API will be running at `http://localhost:5000`

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All protected endpoints require a `user_id` passed via:
- Header: `x-user-id: <number>`
- Query parameter: `?user_id=<number>`
- Body: `{ "user_id": <number> }` (for POST requests)

### Endpoints

#### Authentication Routes

##### POST `/api/auth/register`
Register a new user account.

**Request Body:**
```json
{
  "full_name": "John Doe",
  "mobile_number": "9876543210",
  "email": "john@example.com",
  "username": "johndoe",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "status_code": 201,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": 1,
      "full_name": "John Doe",
      "mobile_number": "9876543210",
      "email": "john@example.com",
      "username": "johndoe",
      "is_verified": false,
      "account_status": "pending_verification",
      "customer_id": "CUS2379068596",
      "account_number": "042379066707",
      "created_at": "2026-03-19T07:10:38.002Z",
      "updated_at": "2026-03-19T07:10:38.002Z"
    }
  }
}
```

#### User Management Routes

##### GET `/api/users`
Get all registered users.

##### PATCH `/api/users/:id`
Update user information.

##### DELETE `/api/users/:id`
Delete a user account.

#### Stock Routes

##### GET `/api/stocks/:symbol`
Get stock information and current price.

**Response:**
```json
{
  "status_code": 200,
  "message": "Stock fetched successfully",
  "data": {
    "stock": {
      "id": 1,
      "symbol": "AAPL",
      "name": "Apple Inc.",
      "exchange": "NASDAQ",
      "currentPrice": 150.25,
      "previousClose": 148.50,
      "dayHigh": 152.00,
      "dayLow": 149.00,
      "changePercent": 1.18
    }
  }
}
```

#### Portfolio Routes

##### GET `/api/portfolio`
Get user's investment portfolio.

**Response:**
```json
{
  "status_code": 200,
  "message": "Portfolio fetched successfully",
  "data": {
    "userId": 1,
    "totalInvested": 750.00,
    "currentValue": 825.50,
    "profit": 75.50,
    "stocks": [
      {
        "stockId": 1,
        "symbol": "AAPL",
        "name": "Apple Inc.",
        "exchange": "NASDAQ",
        "qty": 5,
        "avgPrice": 150.00,
        "totalInvested": 750.00,
        "currentPrice": 165.10,
        "currentValue": 825.50,
        "profit": 75.50
      }
    ]
  }
}
```

#### Transaction Routes

##### GET `/api/transactions`
Get user's transaction history.

##### POST `/api/transactions/buy`
Buy stocks.

**Request Body:**
```json
{
  "symbol": "AAPL",
  "quantity": 5,
  "price": 150.25
}
```

##### POST `/api/transactions/sell`
Sell stocks.

**Request Body:**
```json
{
  "symbol": "AAPL",
  "quantity": 2,
  "price": 155.00
}
```

## 🗄️ Database Schema

### Tables

- **users**: User account information
- **stocks**: Stock symbols and metadata
- **portfolio**: User stock holdings
- **transactions**: Buy/sell transaction records

### Schema Details

```sql
-- Users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    username VARCHAR(60) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(40) NOT NULL DEFAULT 'pending_verification',
    customer_id VARCHAR(20) NOT NULL UNIQUE,
    account_number VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Stocks table
CREATE TABLE stocks (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(150),
    exchange VARCHAR(10) NOT NULL DEFAULT 'NSE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Portfolio table
CREATE TABLE portfolio (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stock_id INT NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    total_quantity NUMERIC(18, 4) NOT NULL DEFAULT 0,
    avg_price NUMERIC(18, 4) NOT NULL DEFAULT 0,
    total_invested NUMERIC(18, 4) NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, stock_id)
);

-- Transactions table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stock_id INT NOT NULL REFERENCES stocks(id) ON DELETE CASCADE,
    type VARCHAR(10) NOT NULL CHECK (type IN ('BUY', 'SELL')),
    quantity NUMERIC(18, 4) NOT NULL,
    price NUMERIC(18, 4) NOT NULL,
    total NUMERIC(18, 4) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## 🧪 Testing

### Using Postman
1. Import `Backend_Neo_Bank.postman_collection.json`
2. Set environment variables for `base_url` and `user_id`
3. Run the collection tests

### Manual Testing
```bash
# Test API health
curl http://localhost:5000/

# Register a user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Test User",
    "mobile_number": "9999999999",
    "email": "test@example.com",
    "username": "testuser",
    "password": "TestPass123!"
  }'

# Get portfolio (replace 1 with actual user_id)
curl "http://localhost:5000/api/portfolio?user_id=1"
```

## 🚀 Deployment

### Environment Variables for Production
```env
DATABASE_URL=your-production-database-url
NODE_ENV=production
PORT=5000
```

### Deploy to Heroku/Vercel/etc.
1. Set environment variables in your hosting platform
2. Run database migrations if needed
3. Deploy the application

## 📁 Project Structure

```
Backend_Neo_Bank/
├── src/
│   ├── app.js                 # Main application setup
│   ├── db/
│   │   ├── db.js             # Database connection
│   │   └── schema.sql        # Database schema
│   ├── controllers/          # Route handlers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── stockController.js
│   │   ├── transactionController.js
│   │   └── portfolioController.js
│   ├── models/               # Database models
│   │   ├── userModel.js
│   │   ├── stockModel.js
│   │   ├── transactionModel.js
│   │   └── portfolioModel.js
│   ├── routes/               # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── stockRoutes.js
│   │   ├── transactionRoutes.js
│   │   └── portfolioRoutes.js
│   ├── middleware/           # Custom middleware
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── services/             # External services
│   │   └── priceService.js
│   └── utils/                # Utility functions
│       └── helpers.js
├── .env                      # Environment variables
├── package.json              # Dependencies and scripts
├── Server.js                 # Alternative server entry point
└── README.md                 # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

If you have any questions or need help, please open an issue on GitHub or contact the maintainers.

## 🔄 Future Enhancements

- [ ] JWT authentication implementation
- [ ] Email verification system
- [ ] Two-factor authentication
- [ ] Real-time notifications
- [ ] Advanced portfolio analytics
- [ ] Mobile app API endpoints
- [ ] Payment gateway integration
- [ ] Admin dashboard
- [ ] API rate limiting
- [ ] Comprehensive logging
- [ ] Unit and integration tests

---

**Made with ❤️ for the Neo Bank project**