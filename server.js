const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(__dirname));

const SECRET = 'your_secret_key_here';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'khaled.pc.200@gmail.com',      // ضع بريدك جيميل هنا
    pass: 'ulcgouhdarqdaoks'          // رمز التطبيق من Google وليس كلمة المرور العادية
  }
});

app.post('/request-link', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).send('Email is required.');

  const token = jwt.sign({ email }, SECRET, { expiresIn: '15m' });
  const magicLink = `http://localhost:3000/authenticate?token=${token}`;

  const mailOptions = {
    from: 'your_gmail@gmail.com',
    to: email,
    subject: 'Your Login Link',
    text: `Click here to log in: ${magicLink}`
  };

  transporter.sendMail(mailOptions, (err, info) => {
    if (err) {
      console.log('Email Send Error:', err); // هنا ستظهر أي مشكلة في الطرفية
      return res.status(500).send('Error sending email.');
    }
    console.log('Email sent:', info.response); // إذا تم الإرسال بنجاح تظهر هنا
    res.send('Login link sent to your email.');
  });
});

app.get('/authenticate', (req, res) => {
  const { token } = req.query;
  try {
    const payload = jwt.verify(token, SECRET);
    res.redirect('/2fa.html');
  } catch (e) {
    res.status(400).send('Invalid or expired link.');
  }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
