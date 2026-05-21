import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styled from "styled-components";
import { CheckCircle, ShieldCheck, XCircle, Loader2, Video, Home } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const Page = styled.div`
  min-height: 100vh;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

const Card = styled(motion.div)`
  background: white;
  width: 100%;
  max-width: 440px;
  border-radius: 1.5rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  text-align: center;
`;

const Header = styled.div`
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  padding: 2rem 1.5rem;
  color: white;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
`;

const Subtitle = styled.p`
  margin: 0.5rem 0 0;
  color: #bfdbfe;
  font-size: 0.9rem;
`;

const Body = styled.div`
  padding: 2rem 1.5rem;
`;

const Price = styled.div`
  font-size: 2.5rem;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 1.5rem;
`;

const QrWrapper = styled.div`
  padding: 1rem;
  background: white;
  border: 2px dashed #cbd5e1;
  border-radius: 1rem;
  display: inline-block;
  margin-bottom: 1.5rem;
`;

const SecureText = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: #16a34a;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 2rem;
`;

const PayButton = styled(motion.button)`
  width: 100%;
  padding: 1rem;
  border-radius: 0.75rem;
  border: none;
  background: #2563eb;
  color: white;
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  margin-bottom: 1rem;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
`;

const CancelButton = styled.button`
  width: 100%;
  padding: 1rem;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  background: transparent;
  color: #64748b;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  &:hover {
    background: #f1f5f9;
    color: #0f172a;
  }
`;

const MockPayment: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paymentState, setPaymentState] = useState<'idle' | 'processing' | 'success'>('idle');
  const [meetLink, setMeetLink] = useState<string>('');

  const BACKEND =
    (import.meta as any).env?.VITE_BACKEND_URL || "http://localhost:5000";

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/sessions`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        const data = await res.json();
        if (data.success) {
          const found = data.sessions.find((s: any) => s._id === sessionId);
          if (found) {
            setSession(found);
          } else {
            alert("Session not found");
            navigate("/sessions");
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId, navigate, BACKEND]);

  useEffect(() => {
    // 10-second fake auto-detect
    if (!loading && session && paymentState === 'idle') {
      const timer = setTimeout(() => {
        handleSimulatePayment();
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [loading, session, paymentState]);

  const handleSimulatePayment = async () => {
    setPaymentState('processing');
    
    // Artificial delay to simulate banking process
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      const res = await fetch(`${BACKEND}/api/payments/mock-verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (data.success) {
        setMeetLink(data.meetLink || '');
        setPaymentState('success');
      } else {
        alert(data.message || "Payment failed");
        setPaymentState('idle');
      }
    } catch (err) {
      alert("Error confirming payment");
      setPaymentState('idle');
    }
  };

  if (loading) return <Page>Loading payment details...</Page>;
  if (!session) return null;

  return (
    <Page>
      <Card
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Header>
          <Title>
            {paymentState === 'success' ? 'Payment Successful' : 'Mentora Secure Checkout'}
          </Title>
          <Subtitle>
            {paymentState === 'success' ? 'Transaction Complete' : 'Scan QR to complete booking'}
          </Subtitle>
        </Header>
        <Body>
          <AnimatePresence mode="wait">
            {paymentState === 'idle' && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Price>₹{session.price || 500}</Price>
                <QrWrapper>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                      `upi://pay?pa=${process.env.REACT_APP_TEST_UPI_ID || "mentora@upi"}&pn=Mentora%20Platform&am=1&cu=INR&tn=Session-${sessionId}`
                    )}`}
                    alt="Payment QR"
                    width="200"
                    height="200"
                  />
                </QrWrapper>
                <SecureText>
                  <Loader2 size={18} className="spin" style={{ animation: 'spin 1.5s linear infinite' }} /> 
                  Awaiting UPI Payment...
                </SecureText>
                
                <PayButton
                  style={{ background: '#94a3b8', cursor: 'not-allowed', display: 'none' }}
                  disabled
                >
                  <CheckCircle size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                  Simulate Successful Payment
                </PayButton>
                <CancelButton onClick={() => navigate("/sessions")}>
                  <XCircle size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                  Cancel Payment
                </CancelButton>
              </motion.div>
            )}

            {paymentState === 'processing' && (
              <motion.div
                key="processing"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ padding: '3rem 0' }}
              >
                <Loader2 size={64} color="#2563eb" className="spin" style={{ margin: '0 auto', animation: 'spin 1.5s linear infinite' }} />
                <Title style={{ marginTop: '1.5rem', color: '#0f172a' }}>Processing Payment...</Title>
                <p style={{ color: '#64748b', marginTop: '0.5rem' }}>Please do not close this window.</p>
                <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
              </motion.div>
            )}

            {paymentState === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', bounce: 0.5 }}
                style={{ padding: '2rem 0' }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12, delay: 0.2 }}
                >
                  <CheckCircle size={80} color="#10b981" style={{ margin: '0 auto' }} />
                </motion.div>
                <Title style={{ marginTop: '1.5rem', color: '#0f172a', fontSize: '1.8rem' }}>₹{session.price || 500} Paid</Title>
                <p style={{ color: '#16a34a', fontWeight: 'bold', margin: '0.5rem 0 2rem' }}>Payment Done. Session has been booked!</p>
                
                {meetLink && (
                  <PayButton
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => window.open(meetLink, '_blank')}
                    style={{ background: '#10b981', marginBottom: '1rem' }}
                  >
                    <Video size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                    Join Google Meet Now
                  </PayButton>
                )}
                
                <CancelButton onClick={() => navigate("/sessions")}>
                  <Home size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                  Back to Dashboard
                </CancelButton>
              </motion.div>
            )}
          </AnimatePresence>
        </Body>
      </Card>
    </Page>
  );
};

export default MockPayment;
