import React, { useState } from 'react';
import { Form, Input, Button, Card, Row, Col, Typography, message, Checkbox } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/Auth';
import { EyeInvisibleOutlined, EyeOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const Register = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
    const { signup } = useAuth();
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const additionalData = {
                firstName: values.firstName,
                lastName: values.lastName,
                phone: values.phone,
                accountType: 'checking',
            };

            await signup(values.email, values.password, additionalData);
            message.success('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            if (error.code === 'auth/email-already-in-use') {
                message.error('Email is already registered. Please login instead.');
            } else {
                message.error(error.message || 'Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const onFinishFailed = (errorInfo) => {
        console.log('Failed:', errorInfo);
    };

    return (
        <div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 px-4 py-8'>
            <Row gutter={32} style={{ width: '100%', maxWidth: '900px' }}>
                {/* Left Column - Brand Message */}
                <Col xs={24} sm={24} md={12} className='flex flex-col justify-center'>
                    <div className='mb-8'>
                        <Title level={2} className='text-emerald-600 mb-4'>
                            Join Us Today!
                        </Title>
                        <Text className='text-gray-600 text-lg'>
                            Create your account and start managing your finances with ease. Open an account in minutes and enjoy secure banking.
                        </Text>
                    </div>
                    <div className='space-y-4'>
                        <div className='flex items-center gap-3'>
                            <div className='w-3 h-3 bg-emerald-600 rounded-full'></div>
                            <Text>Instant Account Opening</Text>
                        </div>
                        <div className='flex items-center gap-3'>
                            <div className='w-3 h-3 bg-emerald-600 rounded-full'></div>
                            <Text>Zero Account Fees</Text>
                        </div>
                        <div className='flex items-center gap-3'>
                            <div className='w-3 h-3 bg-emerald-600 rounded-full'></div>
                            <Text>Secure & Verified</Text>
                        </div>
                    </div>
                </Col>

                {/* Right Column - Register Form */}
                <Col xs={24} sm={24} md={12}>
                    <Card
                        className='shadow-lg rounded-lg'
                        style={{
                            background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
                        }}
                    >
                        <div className='mb-6'>
                            <Title level={3} className='text-center text-gray-800'>Create Account</Title>
                            <Text className='block text-center text-gray-500 mb-4'>
                                Fill in your details to get started
                            </Text>
                        </div>

                        <Form
                            form={form}
                            layout='vertical'
                            onFinish={onFinish}
                            onFinishFailed={onFinishFailed}
                            autoComplete='off'
                        >
                            <Row gutter={16}>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={<span className='font-medium'>First Name</span>}
                                        name='firstName'
                                        rules={[{ required: true, message: 'Please enter your first name' }]}
                                    >
                                        <Input placeholder='John' size='large' className='rounded-lg' />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Form.Item
                                        label={<span className='font-medium'>Last Name</span>}
                                        name='lastName'
                                        rules={[{ required: true, message: 'Please enter your last name' }]}
                                    >
                                        <Input placeholder='Doe' size='large' className='rounded-lg' />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item
                                label={<span className='font-medium'>Email Address</span>}
                                name='email'
                                rules={[
                                    { required: true, message: 'Please enter your email' },
                                    { type: 'email', message: 'Please enter a valid email' },
                                ]}
                            >
                                <Input placeholder='you@example.com' size='large' className='rounded-lg' />
                            </Form.Item>

                            <Form.Item
                                label={<span className='font-medium'>Phone Number</span>}
                                name='phone'
                                rules={[
                                    { required: true, message: 'Please enter your phone number' },
                                    {
                                        pattern: /^[0-9\-\+]{10,}$/,
                                        message: 'Please enter a valid phone number',
                                    },
                                ]}
                            >
                                <Input placeholder='+1 (555) 000-0000' size='large' className='rounded-lg' />
                            </Form.Item>

                            <Form.Item
                                label={<span className='font-medium'>Password</span>}
                                name='password'
                                rules={[
                                    { required: true, message: 'Please create a password' },
                                    { min: 6, message: 'Password must be at least 6 characters' },
                                ]}
                            >
                                <Input.Password
                                    placeholder='Create a strong password'
                                    size='large'
                                    className='rounded-lg'
                                    iconRender={(visible) =>
                                        visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                                    }
                                />
                            </Form.Item>

                            <Form.Item
                                label={<span className='font-medium'>Confirm Password</span>}
                                name='confirmPassword'
                                dependencies={['password']}
                                rules={[
                                    { required: true, message: 'Please confirm your password' },
                                    ({ getFieldValue }) => (
                                        {
                                            validator(_, value) {
                                                if (!value || getFieldValue('password') === value) {
                                                    return Promise.resolve();
                                                }
                                                return Promise.reject(new Error('Passwords do not match'));
                                            },
                                        }
                                    ),
                                ]}
                            >
                                <Input.Password
                                    placeholder='Confirm your password'
                                    size='large'
                                    className='rounded-lg'
                                    iconRender={(visible) =>
                                        visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                                    }
                                />
                            </Form.Item>

                            <Form.Item
                                name='terms'
                                valuePropName='checked'
                                rules={[
                                    {
                                        validator: (_, value) =>
                                            value ? Promise.resolve() : Promise.reject(new Error('You must agree to terms')),
                                    },
                                ]}
                            >
                                <Checkbox className='text-gray-600'>
                                    <span className='text-sm'>
                                        I agree to the{' '}
                                        <a href='#' className='text-emerald-600 hover:text-emerald-700'>
                                            Terms & Conditions
                                        </a>
                                    </span>
                                </Checkbox>
                            </Form.Item>

                            <Form.Item>
                                <Button
                                    type='primary'
                                    htmlType='submit'
                                    size='large'
                                    loading={loading}
                                    className='w-full bg-emerald-600 hover:bg-emerald-700 rounded-lg font-semibold text-base'
                                >
                                    Create Account
                                </Button>
                            </Form.Item>

                            <div className='text-center mt-4'>
                                <Text className='text-gray-600'>
                                    Already have an account?{' '}
                                    <a href='/login' className='text-emerald-600 font-semibold hover:text-emerald-700'>
                                        Sign In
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

export default Register;