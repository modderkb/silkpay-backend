// Predict Page
app.get('/predict', (req, res) => {
  res.sendFile(path.join(__dirname, 'predict.html'));
});

// Payment Page (key ke saath)
app.get('/payment', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});
