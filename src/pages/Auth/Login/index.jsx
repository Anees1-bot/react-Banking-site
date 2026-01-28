import React, { useState } from 'react';
import { Form, Input, Button, Card, Row, Col, Typography, message, Checkbox } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/Auth';
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Login = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await login(values.email, values.password);
            message.success('Login successful!');
            navigate('/dashboard');
        } catch (error) {
            message.error(error.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    return (
        <div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4'>
            <Row gutter={32} style={{ width: '100%', maxWidth: '900px' }}>
                {/* Left Column - Brand Message */}
                <Col xs={24} sm={24} md={12} className='flex flex-col justify-center'>
                    <div className='mb-8'>
                        <Title level={2} className='text-indigo-600 mb-4'>
                            Welcome Back!
                        </Title>
                        <Text className='text-gray-600 text-lg'>
                            Access your account to manage transactions, check balances, and handle your finances securely.
                        </Text>
                    </div>
                    <div className='space-y-4'>
                        <div className='flex items-center gap-3'>
                            <div className='w-3 h-3 bg-indigo-600 rounded-full'></div>
                            <Text>Secure Banking Experience</Text>
                        </div>
                        <div className='flex items-center gap-3'>
                            <div className='w-3 h-3 bg-indigo-600 rounded-full'></div>
                            <Text>24/7 Account Access</Text>
                        </div>
                        <div className='flex items-center gap-3'>
                            <div className='w-3 h-3 bg-indigo-600 rounded-full'></div>
                            <Text>Real-time Transactions</Text>
                        </div>
                    </div>
                </Col>

                {/* Right Column - Login Form */}
                <Col xs={24} sm={24} md={12}>
                    <Card
                        className='shadow-lg rounded-lg'
                        style={{
                            background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 100%)',
                        }}
                    >
                        <div className='mb-6'>
                            <Title level={3} className='text-center text-gray-800'>Sign In</Title>
                            <Text className='block text-center text-gray-500 mb-4'>
                                Enter your credentials to continue
                            </Text>
                        </div>

                        <Form
                            form={form}
                            layout='vertical'
                            onFinish={onFinish}
                            onFinishFailed={onFinishFailed}
                            autoComplete='off'
                        >
                            <Form.Item
                                label={<span className='font-medium'>Email Address</span>}
                                name='email'
                                rules={[
                                    { required: true, message: 'Please enter your email' },
                                    { type: 'email', message: 'Please enter a valid email' },
                                ]}
                            >
                                <Input
                                    placeholder='you@example.com'
                                    size='large'
                                    className='rounded-lg'
                                />
                            </Form.Item>

                            <Form.Item
                                label={<span className='font-medium'>Password</span>}
                                name='password'
                                rules={[
                                    { required: true, message: 'Please enter your password' },
                                    { min: 6, message: 'Password must be at least 6 characters' },
                                ]}
                            >
                                <Input.Password
                                    placeholder='Enter your password'
                                    size='large'
                                    className='rounded-lg'
                                    iconRender={(visible) =>
                                        visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                                    }
                                />
                            </Form.Item>

                            <Form.Item name='remember' valuePropName='checked' initialValue={false}>
                                <Checkbox className='text-gray-600'>
                                    <span className='text-sm'>Remember me</span>
                                </Checkbox>
                            </Form.Item>

                            <Form.Item>
                                <Button
                                    type='primary'
                                    htmlType='submit'
                                    size='large'
                                    loading={loading}
                                    className='w-full bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold text-base'
                                >
                                    Sign In
                                </Button>
                            </Form.Item>

                            <div className='text-center mt-4'>
                                <Text className='text-gray-600'>
                                    Don't have an account?{' '}
                                    <a href='/register' className='text-indigo-600 font-semibold hover:text-indigo-700'>
                                        Sign Up
                                    </a>
                                </Text>
                            </div>
                        </Form>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Login;