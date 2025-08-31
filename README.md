# 📚 Book Club Membership Website

A full-stack web application for a book club membership platform with user authentication, premium subscriptions, and Stripe payment integration.

## ✨ Features

- **User Authentication**: Secure signup/login with bcrypt password hashing and JWT tokens
- **Premium Membership**: Monthly subscription (₹799/month) with Stripe Checkout
- **Responsive Design**: Modern, mobile-friendly UI with glassmorphism aesthetics
- **Protected Routes**: Premium content only accessible to paid members
- **Payment Processing**: Secure Stripe integration with webhook handling
- **Sidebar Navigation**: Fixed sidebar with additional navigation options
- **Indian Theme**: Dark blue gradient background with Indian Rupee pricing
- **Glassmorphism UI**: Modern glass-like effects and premium animations

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Stripe account (for payment processing)

### Installation

1. **Clone or download the project files**
   ```bash
   # If you have the files locally, navigate to the project directory
   cd myweb
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp env.example .env
   
   # Edit .env with your actual values
   # You'll need to get these from your Stripe dashboard
   ```

4. **Set up Stripe (REQUIRED for payments to work)**
   ```bash
   # Go to https://stripe.com and create an account
   # Get your test API keys from the Dashboard
   # Update your .env file with the real keys
   ```

4. **Configure your .env file**
   ```env
   # Server Configuration
   PORT=3000
   BASE_URL=http://localhost:3000
   
   # JWT Configuration (change this to a secure random string)
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
   
   # Stripe Configuration (get these from your Stripe dashboard)
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
   STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
   STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret_here
   ```

5. **Start the server**
   ```bash
   npm start
   # or for development with auto-restart
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### Custom Payment Gateway Setup

This project includes a **custom-built payment gateway** that supports multiple payment methods:

#### Supported Payment Methods:
- **Credit/Debit Cards** - Secure card processing with validation
- **UPI (Unified Payments Interface)** - Popular in India with apps like Google Pay, PhonePe, Paytm
- **Net Banking** - Direct bank transfers from major Indian banks
- **Digital Wallets** - Paytm, MobiKwik, Amazon Pay, FreeCharge

#### Features:
- **Multi-method Support** - Users can choose their preferred payment method
- **Real-time Validation** - Form validation and error handling
- **Security Features** - Payment hashing, session management, and secure processing
- **Responsive Design** - Works seamlessly on all devices
- **Indian Localization** - Supports Indian Rupees (₹) and popular payment methods

#### Configuration:
1. **Set up environment variables** in your `.env` file:
   ```env
   MERCHANT_ID=your_merchant_id_here
   GATEWAY_URL=https://your-payment-gateway.com
   SUCCESS_URL=http://localhost:3000/success
   FAILURE_URL=http://localhost:3000/cancel
   GATEWAY_KEY=your_32_character_gateway_secret_key_here
   ```

2. **For production**, integrate with actual payment gateways like:
   - Razorpay
   - PayU
   - CCAvenue
   - Instamojo
   - Or your own payment processor

### JWT Secret

Generate a secure random string for your JWT_SECRET:
```bash
# On Unix/Linux/Mac
openssl rand -base64 32

# Or use a secure random string generator
```

## 📁 Project Structure

```
myweb/
├── server.js              # Main Express server
├── auth.js                # Authentication routes and middleware
├── payments.js            # Custom payment gateway integration
├── .env                   # Environment variables (create from env.example)
├── index.html             # Home page
├── signup.html            # User registration
├── login.html             # User login
├── premium.html           # Premium membership page
├── payment-gateway.html   # Custom payment gateway interface
├── success.html           # Payment success page
├── cancel.html            # Payment cancellation page
├── style.css              # Main stylesheet
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## 🛠️ API Endpoints

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile (protected)
- `POST /auth/upgrade-to-premium` - Upgrade user to premium (protected)

### Payments
- `POST /payments/checkout` - Create payment session
- `POST /payments/process` - Process payment with selected method
- `POST /payments/callback` - Payment callback handler
- `GET /payments/methods` - Get available payment methods
- `GET /payments/status/:paymentId` - Get payment status

## 💳 Payment Flow

1. User signs up/logs in
2. User navigates to premium page
3. User clicks "Join Premium" button
4. Custom payment session is created (₹799/month)
5. User is redirected to payment gateway
6. User selects payment method (Card/UPI/Net Banking/Wallet)
7. User completes payment with chosen method
8. Payment is processed securely
9. User is redirected to success page
10. User's premium status is updated
11. User can now access premium content

## 🇮🇳 Indian Localization

- **Currency**: All pricing displayed in Indian Rupees (₹)
- **Pricing**: Premium membership at ₹799/month
- **Theme**: Dark blue gradient background with Indian-inspired accents
- **Design**: Glassmorphism UI with premium animations

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Protected Routes**: Middleware to verify user authentication
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for security

## 🎨 Frontend Features

- **Responsive Design**: Works on all device sizes
- **Modern UI**: Clean, professional appearance
- **Interactive Elements**: Hover effects and smooth transitions
- **Form Validation**: Client-side and server-side validation
- **Dynamic Navigation**: Updates based on user authentication status

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use production Stripe keys
- Set secure JWT secret
- Configure proper BASE_URL
- Set up SSL/HTTPS

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Change PORT in .env file
   PORT=3001
   ```

2. **Stripe keys not working**
   - Ensure you're using test keys for development
   - Check that keys are properly copied to .env file
   - Verify Stripe account is active

3. **JWT errors**
   - Ensure JWT_SECRET is set in .env
   - Check that JWT_SECRET is a secure random string

4. **Database errors**
   - This demo uses in-memory storage
   - Users will be lost on server restart
   - For production, implement a real database

## 🔮 Future Enhancements

- **Database Integration**: Replace in-memory storage with PostgreSQL/MongoDB
- **Email Notifications**: Send welcome emails and payment confirmations
- **User Profiles**: Extended user information and preferences
- **Book Management**: CRUD operations for book recommendations
- **Discussion Forums**: Real-time chat and discussion features
- **Admin Panel**: User management and analytics dashboard
- **Mobile App**: React Native or Flutter mobile application

## 📝 License

This project is for educational and demonstration purposes. Feel free to use and modify as needed.

## 🤝 Support

For questions or issues:
- Check the troubleshooting section above
- Review Stripe documentation for payment-related issues
- Ensure all environment variables are properly configured

## 🎯 Demo Credentials

For testing purposes, you can create accounts with any email/password combination. The system will hash passwords and store them securely.

---

**Happy Reading! 📖✨**
