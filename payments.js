const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// In-memory storage for demo (replace with database in production)
const payments = [];
const users = require('./auth').users; // Import users from auth.js

// Payment gateway configuration
const PAYMENT_CONFIG = {
    MERCHANT_ID: process.env.MERCHANT_ID || 'MERCH_' + Math.random().toString(36).substr(2, 9),
    GATEWAY_URL: process.env.GATEWAY_URL || 'https://secure-payment-gateway.com',
    SUCCESS_URL: process.env.SUCCESS_URL || 'http://localhost:3000/success',
    FAILURE_URL: process.env.FAILURE_URL || 'http://localhost:3000/cancel',
    CURRENCY: 'INR',
    GATEWAY_KEY: process.env.GATEWAY_KEY || crypto.randomBytes(32).toString('hex')
};

// Payment methods supported
const PAYMENT_METHODS = {
    CREDIT_CARD: 'credit_card',
    DEBIT_CARD: 'debit_card',
    UPI: 'upi',
    NET_BANKING: 'net_banking',
    WALLET: 'wallet'
};

// Bank list for net banking
const BANKS = [
    { code: 'HDFC', name: 'HDFC Bank', logo: '🏦' },
    { code: 'ICICI', name: 'ICICI Bank', logo: '🏦' },
    { code: 'SBI', name: 'State Bank of India', logo: '🏦' },
    { code: 'AXIS', name: 'Axis Bank', logo: '🏦' },
    { code: 'KOTAK', name: 'Kotak Mahindra Bank', logo: '🏦' },
    { code: 'YES', name: 'Yes Bank', logo: '🏦' }
];

// UPI apps
const UPI_APPS = [
    { name: 'Google Pay', code: 'gpay', logo: '📱' },
    { name: 'PhonePe', code: 'phonepe', logo: '📱' },
    { name: 'Paytm', code: 'paytm', logo: '📱' },
    { name: 'BHIM', code: 'bhim', logo: '📱' }
];

// Wallet providers
const WALLETS = [
    { name: 'Paytm', code: 'paytm', logo: '💳' },
    { name: 'MobiKwik', code: 'mobikwik', logo: '💳' },
    { name: 'Amazon Pay', code: 'amazonpay', logo: '💳' },
    { name: 'FreeCharge', code: 'freecharge', logo: '💳' }
];

// Create payment session
router.post('/checkout', async (req, res) => {
    const { userId, userEmail, amount = 799, paymentMethod } = req.body;

    if (!userId || !userEmail) {
        return res.status(400).json({ error: 'User ID and email are required' });
    }

    try {
        // Generate unique payment ID
        const paymentId = 'PAY_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Create payment session
        const paymentSession = {
            id: paymentId,
            userId,
            userEmail,
            amount,
            currency: PAYMENT_CONFIG.CURRENCY,
            paymentMethod: paymentMethod || PAYMENT_METHODS.CREDIT_CARD,
            status: 'pending',
            createdAt: new Date(),
            expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
            gatewayData: {
                merchantId: PAYMENT_CONFIG.MERCHANT_ID,
                orderId: paymentId,
                amount: amount * 100, // Convert to smallest currency unit (paise)
                currency: PAYMENT_CONFIG.CURRENCY,
                successUrl: PAYMENT_CONFIG.SUCCESS_URL,
                failureUrl: PAYMENT_CONFIG.FAILURE_URL,
                callbackUrl: `${req.protocol}://${req.get('host')}/payments/callback`
            }
        };

        // Store payment session
        payments.push(paymentSession);

        // Generate payment hash for security
        const paymentHash = generatePaymentHash(paymentSession);

        res.json({
            success: true,
            paymentId,
            paymentUrl: `${req.protocol}://${req.get('host')}/payment-gateway?session=${paymentId}`,
            session: paymentId,
            hash: paymentHash,
            amount,
            currency: PAYMENT_CONFIG.CURRENCY,
            expiresAt: paymentSession.expiresAt
        });

    } catch (error) {
        console.error('Payment session creation error:', error);
        res.status(500).json({ error: 'Failed to create payment session' });
    }
});

// Process payment
router.post('/process', async (req, res) => {
    const { paymentId, paymentData, hash } = req.body;

    try {
        // Find payment session
        const payment = payments.find(p => p.id === paymentId);
        if (!payment) {
            return res.status(404).json({ error: 'Payment session not found' });
        }

        // Verify payment hash
        if (!verifyPaymentHash(payment, hash)) {
            return res.status(400).json({ error: 'Invalid payment hash' });
        }

        // Check if payment expired
        if (new Date() > payment.expiresAt) {
            return res.status(400).json({ error: 'Payment session expired' });
        }

        // Process payment based on method
        const paymentResult = await processPayment(payment, paymentData);
        
        if (paymentResult.success) {
            // Update payment status
            payment.status = 'completed';
            payment.completedAt = new Date();
            payment.transactionId = paymentResult.transactionId;
            payment.gatewayResponse = paymentResult.gatewayResponse;

            // Update user premium status
            const user = users.find(u => u.id === payment.userId);
            if (user) {
                user.isPremium = true;
                user.premiumSince = new Date();
                user.lastPayment = payment.amount;
            }

            res.json({
                success: true,
                transactionId: paymentResult.transactionId,
                status: 'completed',
                redirectUrl: PAYMENT_CONFIG.SUCCESS_URL
            });
        } else {
            payment.status = 'failed';
            payment.failureReason = paymentResult.error;
            
            res.json({
                success: false,
                error: paymentResult.error,
                redirectUrl: PAYMENT_CONFIG.FAILURE_URL
            });
        }

    } catch (error) {
        console.error('Payment processing error:', error);
        res.status(500).json({ error: 'Payment processing failed' });
    }
});

// Payment callback (for external gateway integration)
router.post('/callback', (req, res) => {
    const { paymentId, status, transactionId, signature } = req.body;
    
    try {
        // Verify callback signature
        if (!verifyCallbackSignature(req.body, signature)) {
            return res.status(400).json({ error: 'Invalid callback signature' });
        }

        const payment = payments.find(p => p.id === paymentId);
        if (!payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        if (status === 'success') {
            payment.status = 'completed';
            payment.completedAt = new Date();
            payment.transactionId = transactionId;
            
            // Update user premium status
            const user = users.find(u => u.id === payment.userId);
            if (user) {
                user.isPremium = true;
                user.premiumSince = new Date();
            }
        } else {
            payment.status = 'failed';
        }

        res.json({ success: true });

    } catch (error) {
        console.error('Callback error:', error);
        res.status(500).json({ error: 'Callback processing failed' });
    }
});

// Get payment methods
router.get('/methods', (req, res) => {
    res.json({
        methods: PAYMENT_METHODS,
        banks: BANKS,
        upiApps: UPI_APPS,
        wallets: WALLETS,
        supportedCurrencies: [PAYMENT_CONFIG.CURRENCY]
    });
});

// Get payment status
router.get('/status/:paymentId', (req, res) => {
    const { paymentId } = req.params;
    const payment = payments.find(p => p.id === paymentId);
    
    if (!payment) {
        return res.status(404).json({ error: 'Payment not found' });
    }

    res.json({
        paymentId: payment.id,
        status: payment.status,
        amount: payment.amount,
        currency: payment.currency,
        createdAt: payment.createdAt,
        completedAt: payment.completedAt,
        transactionId: payment.transactionId
    });
});

// Helper functions
function generatePaymentHash(payment) {
    const data = `${payment.id}${payment.amount}${payment.currency}${payment.userId}`;
    return crypto.createHmac('sha256', PAYMENT_CONFIG.GATEWAY_KEY).update(data).digest('hex');
}

function verifyPaymentHash(payment, hash) {
    const expectedHash = generatePaymentHash(payment);
    return hash === expectedHash;
}

function verifyCallbackSignature(data, signature) {
    const dataString = JSON.stringify(data);
    const expectedSignature = crypto.createHmac('sha256', PAYMENT_CONFIG.GATEWAY_KEY).update(dataString).digest('hex');
    return signature === expectedSignature;
}

async function processPayment(payment, paymentData) {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate payment success/failure (90% success rate for demo)
    const isSuccess = Math.random() > 0.1;
    
    if (isSuccess) {
        return {
            success: true,
            transactionId: 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            gatewayResponse: {
                status: 'approved',
                code: '00',
                message: 'Transaction approved'
            }
        };
    } else {
        return {
            success: false,
            error: 'Payment declined by bank',
            gatewayResponse: {
                status: 'declined',
                code: '51',
                message: 'Insufficient funds'
            }
        };
    }
}

module.exports = router;
