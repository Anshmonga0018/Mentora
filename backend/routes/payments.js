import express from 'express';
import Stripe from 'stripe';
import Session from '../models/Session.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Only initialize Stripe if a real key is configured
const stripeKey = process.env.STRIPE_SECRET_KEY;
const stripe = (stripeKey && !stripeKey.startsWith('your_')) ? new Stripe(stripeKey) : null;

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:3000';

router.post('/create-checkout-session', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const sessionDoc = await Session.findById(sessionId).populate('mentor');
    
    if (!sessionDoc) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    if (sessionDoc.isBooked) {
      return res.status(400).json({ success: false, message: 'Session is already booked' });
    }

    const price = sessionDoc.price || 500; // Default price if not set

    // If Stripe is not configured, bypass payment for development
    if (!stripe) {
      sessionDoc.isBooked = true;
      await sessionDoc.save();
      return res.json({ success: true, devBooking: true, meetLink: sessionDoc.meetLink });
    }

    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: `Mentorship Session with ${sessionDoc.mentor.name || 'Tutor'}`,
              description: `Topic: ${sessionDoc.topic || 'General Mentorship'}`
            },
            unit_amount: price * 100, // Stripe uses the smallest currency unit (paise/cents)
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${CLIENT_URL}/payment-success?session_id={CHECKOUT_SESSION_ID}&mentora_session_id=${sessionDoc._id}`,
      cancel_url: `${CLIENT_URL}/payment-cancel?mentora_session_id=${sessionDoc._id}`,
    });

    res.json({ success: true, url: stripeSession.url });
  } catch (err) {
    console.error('Stripe create session error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/verify', auth, async (req, res) => {
  try {
    const { stripeSessionId, mentoraSessionId } = req.body;
    
    const stripeSession = await stripe.checkout.sessions.retrieve(stripeSessionId);
    
    if (stripeSession.payment_status === 'paid') {
      const sessionDoc = await Session.findById(mentoraSessionId);
      if (sessionDoc && !sessionDoc.isBooked) {
        sessionDoc.isBooked = true;
        await sessionDoc.save();
      }
      return res.json({ success: true, meetLink: sessionDoc.meetLink });
    }
    
    res.status(400).json({ success: false, message: 'Payment not successful' });
  } catch (err) {
    console.error('Payment verify error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/mock-verify', auth, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const sessionDoc = await Session.findById(sessionId);
    if (!sessionDoc) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    if (!sessionDoc.isBooked) {
      sessionDoc.isBooked = true;
      await sessionDoc.save();
    }
    return res.json({ success: true, meetLink: sessionDoc.meetLink });
  } catch (err) {
    console.error('Mock payment verify error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
