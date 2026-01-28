import React, { useEffect, useState } from 'react';
import { Card, Button, Row, Col, Typography, Spin } from 'antd';
import { BankOutlined, SwapOutlined, PlusOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getCountFromServer } from 'firebase/firestore'; 
import { db } from '../../../config/firebase';
import { useAuth } from '../../../context/Auth';

const { Title, Text } = Typography;

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [accountCount, setAccountCount] = useState(0);
  const [transactionCount, setTransactionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCounts() {
      if (!currentUser) return;
      try {
        const accountsQuery = query(collection(db, "accounts"), where("userId", "==", currentUser.uid));
        const accountsSnapshot = await getCountFromServer(accountsQuery);
        setAccountCount(accountsSnapshot.data().count);

        // Fetch total transactions for user's accounts might be complex if we don't store userId on transactions
        // For now, assuming transactions also have userId or we query based on accountIds. 
        // Simplest: store userId on transaction.
        const transactionsQuery = query(collection(db, "transactions"), where("userId", "==", currentUser.uid));
        const transactionsSnapshot = await getCountFromServer(transactionsQuery);
        setTransactionCount(transactionsSnapshot.data().count);
      } catch (error) {
        console.error("Error fetching counts:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchCounts();
  }, [currentUser]);

  if (loading) {
    return <div className="flex justify-center items-center h-full p-20"><Spin size="large" /></div>;
  }

  return (
    <div className="container mx-auto p-6">
      <Title level={2} className="mb-6">Dashboard</Title>
      
      <Row gutter={[24, 24]}>
        {/* Account Card */}
        <Col xs={24} md={12}>
          <Card 
            title={<><BankOutlined /> Accounts</>} 
            bordered={false} 
            className="shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex flex-col items-center mb-6">
              <Text type="secondary" className="text-lg">Total Accounts</Text>
              <Title level={1} style={{ margin: 0, color: '#00A859' }}>{accountCount}</Title>
            </div>
            <div className="flex gap-4 justify-center">
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={() => navigate('/account', { state: { action: 'create' } })}
              >
                Create Account
              </Button>
              <Button 
                icon={<UnorderedListOutlined />} 
                onClick={() => navigate('/account')}
              >
                View Accounts
              </Button>
            </div>
          </Card>
        </Col>

        {/* Transaction Card */}
        <Col xs={24} md={12}>
          <Card 
            title={<><SwapOutlined /> Transactions</>} 
            bordered={false} 
            className="shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex flex-col items-center mb-6">
              <Text type="secondary" className="text-lg">Total Transactions</Text>
              <Title level={1} style={{ margin: 0, color: '#FDB913' }}>{transactionCount}</Title>
            </div>
            <div className="flex justify-center">
              <Button 
                type="default" 
                className="border-primary text-primary"
                icon={<UnorderedListOutlined />} 
                onClick={() => navigate('/transaction')}
              >
                View Transactions
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
