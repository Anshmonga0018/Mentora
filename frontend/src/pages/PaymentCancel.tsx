import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { XCircle, ArrowLeft } from 'lucide-react';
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

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.75rem;
  border-radius: 0.75rem;
  font-weight: 600;
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
  cursor: pointer;
  
  &:hover {
    background: #e2e8f0;
  }
`;

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <Page>
      <Card
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <XCircle size={64} color="#ef4444" style={{ margin: '0 auto' }} />
        <Title>Payment Cancelled</Title>
        <Message>You have cancelled the payment. No charges were made, and your session has not been booked.</Message>
        
        <Button onClick={() => navigate('/sessions')}>
          <ArrowLeft size={18} /> Return to Sessions
        </Button>
      </Card>
    </Page>
  );
};

export default PaymentCancel;
