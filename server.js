
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import { config } from './config.js';
import apiRoutes from './routes/api.js';
import nodemailer from 'nodemailer';
import express from 'express';
import helmet from 'helmet';


process.on('warning', (warning) => {
    console.warn(warning.name);    // 'DeprecationWarning'
    console.warn(warning.message); // Deprecation message
    console.warn(warning.stack);   // Stack trace
  });

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the React app build directory
app.use(express.static(path.join(__dirname, 'dist')));

// API Routes
app.use('/api', apiRoutes);

// Test endpoint to check backend connectivity
app.get('/api/test', (req, res) => {
  res.json({ message: 'Backend is working!' });
});

app.post('/api/contact', async (req, res) => {
  console.log('Received contact form:', req.body); // Log incoming request
  const { user_name, user_email, message } = req.body;

  let transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'jc6690304@gmail.com',
      pass: 'pbsqpiibghxjzenj' // <-- paste your App Password here (no spaces is fine)
    },
  });

  try {
    await transporter.sendMail({
      from: `"${user_name}" <${user_email}>`,
      to: 'jc6690304@gmail.com',
      subject: 'OJT Tracker: New Contact Form Submission', // <-- Set your default subject here
      text: message,
      replyTo: user_email,
    });
    console.log('Email sent successfully!'); // Log success
    res.status(200).json({ message: 'Email sent successfully!' });
  } catch (error) {
    console.error('Error sending email:', error); // Log error
    res.status(500).json({ message: 'Failed to send email.', error });
  }
});

// Catch all handler: send back React's index.html file for any non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});



//helmet function
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`📱 API available at http://localhost:${PORT}/api`);
  console.log(`🌐 Frontend available at http://localhost:${PORT}`);
  console.log(`🔧 Environment: ${config.nodeEnv}`);
});

export default app; 