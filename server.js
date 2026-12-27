const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Login Page
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Payment Page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Order Create API
app.post('/api/create-order', async (req, res) => {
  try {
    const merchantOrderNo = 'ORD-' + Date.now();

    const response = await fetch('https://api.silkpay.live/merchant/api/payin/create', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.SILKPAY_API_TOKEN,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        merchantOrderNo: merchantOrderNo,
        amount: '499.00',
        currency: 'INR',
        notifyUrl: process.env.BACKEND_URL + '/api/silkpay-webhook',
        returnUrl: 'https://silkpay-backend.onrender.com/payment-success'
      })
    });

    const data = await response.json();

    if (data.code === 0) {
      res.json({ success: true, payment_url: data.data.cashierUrl });
    } else {
      res.json({ success: false, error: data.msg || 'Order creation failed' });
    }
  } catch (error) {
    res.json({ success: false, error: 'Server error' });
  }
});

// Webhook
app.post('/api/silkpay-webhook', (req, res) => {
  console.log('Webhook received:', req.body);
  res.status(200).send('OK');
});

// Success Page
app.get('/payment-success', (req, res) => {
  res.sendFile(path.join(__dirname, 'success.html'));
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('Server running on port ' + PORT);
});
