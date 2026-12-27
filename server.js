const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Order create karne ka endpoint
app.post('/api/create-order', async (req, res) => {
  try {
    const merchantOrderNo = 'ORD-' + Date.now(); // Har request ke liye unique order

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
        returnUrl: process.env.FRONTEND_URL + '/payment-success'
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

// SilkPay webhook receive karne ka endpoint
app.post('/api/silkpay-webhook', (req, res) => {
  // Yahan SilkPay ka payment confirmation aayega
  // Abhi ke liye sirf log karein, baad mein order status update karein
  console.log('Webhook received:', req.body);
  res.status(200).send('OK');
});

// Render ke liye zaroori: PORT environment variable use karein, 0.0.0.0 par bind karein
const PORT = process.env.PORT || 10000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('Server running on port ' + PORT);
});