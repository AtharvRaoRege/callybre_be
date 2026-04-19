require('dotenv').config();
const express = require('express');
const { Resend } = require('resend');
const cors = require('cors');

const app = express();
app.use(express.json());
const allowedOrigins = [
  'http://localhost:8080',
  'http://localhost:5173',
  'https://callybre.com',
  'https://www.callybre.com',
];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
}));

const resend = new Resend(process.env.RESEND_API_KEY);

app.post('/api/contact', async (req, res) => {
  const { name, email, project, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'name, email and message are required' });
  }

  const { error } = await resend.emails.send({
    from: 'Callybre Contact <onboarding@resend.dev>',
    to: process.env.RECEIVER_EMAIL || 'business@callybre.com',
    reply_to: email,
    subject: `New enquiry from ${name}${project ? ` — ${project}` : ''}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px">
        <h2 style="margin-bottom:4px">New contact form submission</h2>
        <p style="color:#71717a;font-size:14px;margin-top:0">Callybre website</p>
        <table style="border-collapse:collapse;width:100%;margin:16px 0">
          <tr><td style="padding:8px 0;border-bottom:1px solid #e4e4e7;color:#71717a;font-size:14px;width:120px">Name</td><td style="padding:8px 0;border-bottom:1px solid #e4e4e7;font-size:14px">${name}</td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #e4e4e7;color:#71717a;font-size:14px">Email</td><td style="padding:8px 0;border-bottom:1px solid #e4e4e7;font-size:14px"><a href="mailto:${email}">${email}</a></td></tr>
          <tr><td style="padding:8px 0;border-bottom:1px solid #e4e4e7;color:#71717a;font-size:14px">Category</td><td style="padding:8px 0;border-bottom:1px solid #e4e4e7;font-size:14px">${project || '—'}</td></tr>
        </table>
        <p style="font-size:14px;white-space:pre-wrap">${message}</p>
      </div>
    `,
  });

  if (error) {
    console.error(error);
    return res.status(500).json({ error: 'Failed to send email' });
  }

  res.json({ ok: true });
});

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
