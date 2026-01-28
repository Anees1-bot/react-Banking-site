import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Tabs, message, Typography, Statistic, Row, Col, Spin } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, BankOutlined, NumberOutlined, DollarOutlined } from '@ant-design/icons';
import { useAuth } from '../../../context/Auth';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../../../config/firebase';

const { Title, Paragraph } = Typography;

export default function Home() {
  const { currentUser, userData, login, signup } = useAuth();
  const [loading, setLoading] = useState(false);
  const [accountData, setAccountData] = useState(null);
  const [fetchingAccount, setFetchingAccount] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchAccountDetails() {
      if (currentUser) {
        setFetchingAccount(true);
        try {
          // Fetch the first account found for this user to display on Home
          const q = query(
            collection(db, "accounts"),
            where("userId", "==", currentUser.uid),
            limit(1)
          );
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
             setAccountData(querySnapshot.docs[0].data());
          } else {
             setAccountData(null);
          }
        } catch (error) {
          console.error("Error fetching account:", error);
        } finally {
          setFetchingAccount(false);
        }
      }
    }

    fetchAccountDetails();
  }, [currentUser]);

  const onLogin = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success("Logged in successfully!");
    } catch (error) {
      console.error(error);
      message.error("Failed to login: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const onSignup = async (values) => {
    setLoading(true);
    try {
      await signup(values.email, values.password, {
        username: values.username,
        // We don't store account info here anymore as it's dynamic
        createdAt: new Date().toISOString()
      });
      message.success("Account created successfully!");
    } catch (error) {
      console.error(error);
      message.error("Failed to signup: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (currentUser) {
    return (
      <div className="container mx-auto p-6">
        <Card className="shadow-lg rounded-xl overflow-hidden">
          <div className="bg-primary p-6 text-white text-center">
             <Title level={2} style={{ color: 'white', margin: 0 }}>Welcome back, {userData?.username || currentUser.email}</Title>
             <Paragraph className="text-white opacity-80 mt-2">Here is your account summary</Paragraph>
          </div>
          <div className="p-8">
            {fetchingAccount ? (
                <div className="flex justify-center p-8"><Spin /></div>
            ) : (
                <Row gutter={[24, 24]} justify="center">
                <Col xs={24} sm={12} md={6}>
                    <Statistic
                        title="Account Holder"
                        value={accountData?.fullName || userData?.username || "N/A"}
                        prefix={<UserOutlined />}
                    />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Statistic
                        title="Account Number"
                        value={accountData?.accountNumber || "Wait for setup"}
                        prefix={<NumberOutlined />}
                    />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Statistic
                        title="Account Type"
                        value={accountData?.accountType || "N/A"}
                        prefix={<BankOutlined />}
                    />
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Statistic
                        title="Current Balance"
                        value={accountData?.balance || 0}
                        precision={2}
                        prefix={<DollarOutlined />}
                        suffix="PKR"
                        valueStyle={{ color: '#3f8600' }}
                    />
                </Col>
                </Row>
            )}

            <div className="mt-8 text-center">
               <Button type="primary" size="large" onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8 max-w-2xl">
        <Title level={1} className="text-primary tracking-tight">Welcome to HBL BANK</Title>
        <Paragraph className="text-lg text-gray-600">
          Experience world-class banking at your fingertips. Secure, fast, and reliable services tailored for you.
        </Paragraph>
      </div>

      <div id="login-section" className="w-full max-w-md">
        <Card className="shadow-2xl rounded-2xl border-t-4 border-primary">
          <Tabs
            defaultActiveKey="1"
            items={[
              {
                key: '1',
                label: 'Login',
                children: (
                  <Form
                    name="login"
                    onFinish={onLogin}
                    layout="vertical"
                    size="large"
                  >
                    <Form.Item
                      name="email"
                      rules={[{ required: true, message: 'Please input your Email!' }]}
                    >
                      <Input prefix={<MailOutlined />} placeholder="Email" />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      rules={[{ required: true, message: 'Please input your Password!' }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="Password" />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" block loading={loading} className="bg-primary h-12 text-lg font-semibold">
                        Log in
                      </Button>
                    </Form.Item>
                  </Form>
                ),
              },
              {
                key: '2',
                label: 'Sign Up',
                children: (
                  <Form
                    name="signup"
                    onFinish={onSignup}
                    layout="vertical"
                    size="large"
                  >
                    <Form.Item
                      name="username"
                      rules={[{ required: true, message: 'Please input your Username!' }]}
                    >
                      <Input prefix={<UserOutlined />} placeholder="Username" />
                    </Form.Item>
                    <Form.Item
                      name="email"
                      rules={[{ required: true, message: 'Please input your Email!' }]}
                    >
                      <Input prefix={<MailOutlined />} placeholder="Email" />
                    </Form.Item>
                    <Form.Item
                      name="password"
                      rules={[{ required: true, message: 'Please input your Password!' }]}
                    >
                      <Input.Password prefix={<LockOutlined />} placeholder="Password" />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" block loading={loading} className="bg-primary h-12 text-lg font-semibold">
                        Sign Up
                      </Button>
                    </Form.Item>
                  </Form>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
