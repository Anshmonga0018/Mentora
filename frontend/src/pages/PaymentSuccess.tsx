import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { CheckCircle, Loader2, Video, Home } from 'lucide-react';
import { motion } from 'framer-motion';

const Page = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  padding: 2rem;
`;

const Card = styled(motion.div)`
  background: white;
  padding: 3rem;
  border-radius: 1.5rem;
  box-shadow: 0 10px 25px rgba(0,0,0,0.05);
  text-align: center;
  max-width: 450px;
  width: 100%;
`;

const Title = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
  margin-top: 1rem;
  margin-bottom: 0.5rem;
`;

const Message = styled.p`
  color: #64748b;
  margin-bottom: 2rem;
  line-height: 1.6;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const Button = styled.a<{ $primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem;
  border-radius: 0.75rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  background: ${p => p.$primary ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : '#f1f5f9'};
  color: ${p => p.$primary ? 'white' : '#475569'};
  border: ${p => p.$primary ? 'none' : '1px solid #e2e8f0'};
  
  &:hover {
    opacity: 0.9;
  }
`;

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [meetLink, setMeetLink] = useState('');

  const stripeSessionId = searchParams.get('session_id');
  const mentoraSessionId = searchParams.get('mentora_session_id');
  const BACKEND = (import.meta as any).env?.VITE_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    if (!stripeSessionId || !mentoraSessionId) {
      setError('Invalid payment parameters.');
      setLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/payments/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ stripeSessionId, mentoraSessionId }),
        });
        
        const data = await res.json();
        
        if (data.success) {
          setMeetLink(data.meetLink);
        } else {
          setError(data.message || 'Payment verification failed.');
        }
      } catch (err) {
        setError('Server error during verification.');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [stripeSessionId, mentoraSessionId, BACKEND]);

  return (
    <Page>
      <Card
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {loading ? (
          <>
            <Loader2 size={48} className="spin" color="#6366f1" style={{ margin: '0 auto', animation: 'spin 1s linear infinite' }} />
            <Title>Verifying Payment...</Title>
            <Message>Please wait while we confirm your booking.</Message>
            <style>{`
              @keyframes spin { 100% { transform: rotate(360deg); } }
            `}</style>
          </>
        ) : error ? (
          <>
            <div style={{ color: '#ef4444', marginBottom: '1rem' }}>⚠️</div>
            <Title>Verification Failed</Title>
            <Message>{error}</Message>
            <Button as="button" onClick={() => navigate('/sessions')}>Go Back to Sessions</Button>
          </>
        ) : (
          <>
            <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto' }} />
            <Title>Payment Successful!</Title>
            <Message>Your session has been booked. The tutor has been notified.</Message>
            
            <ButtonGroup>
              {meetLink ? (
                <Button $primary href={meetLink} target="_blank" rel="noreferrer">
                  <Video size={18} /> Join Google Meet
                </Button>
              ) : (
                <Message style={{ color: '#f59e0b', fontSize: '0.9rem' }}>
                  The Google Meet link will be provided by your tutor shortly.
                </Message>
              )}
              <Button as="button" onClick={() => navigate('/sessions')}>
                <Home size={18} /> View My Bookings
              </Button>
            </ButtonGroup>
          </>
        )}
      </Card>
    </Page>
  );
};

export default PaymentSuccess;
