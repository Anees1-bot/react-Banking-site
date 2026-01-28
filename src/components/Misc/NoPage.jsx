import { Row, Col, Typography, Button, Empty } from 'antd';
import { HomeOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const NoPage = () => {
    const navigate = useNavigate();

    return (
        <div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 px-4'>
            <div className='container mx-auto px-4 text-center'>
                <Row gutter={32} justify='center'>
                    <Col xs={24}>
                        <div className='mb-8'>
                            <div className='inline-block'>
                                <Title level={1} className='text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 mb-0'>
                                    404
                                </Title>
                            </div>
                        </div>

                        <Title level={2} className='text-gray-800 mb-3'>
                            Oops! Page Not Found
                        </Title>

                        <Text className='text-lg text-gray-600 block mb-8'>
                            The page you're looking for doesn't exist or has been moved. Let's get you back on track!
                        </Text>

                        <Empty
                            description=''
                            style={{
                                display: 'flex',
                                justifyContent: 'center',
                                marginBottom: '32px',
                            }}
                        />

                        <div className='flex gap-4 justify-center'>
                            <Button
                                type='primary'
                                size='large'
                                icon={<HomeOutlined />}
                                onClick={() => navigate('/')}
                                className='bg-indigo-600 hover:bg-indigo-700 rounded-lg font-semibold px-8'
                            >
                                Go to Home
                            </Button>
                            <Button
                                type='default'
                                size='large'
                                icon={<ArrowLeftOutlined />}
                                onClick={() => navigate(-1)}
                                className='rounded-lg font-semibold px-8'
                            >
                                Go Back
                            </Button>
                        </div>

                        <div className='mt-12 p-6 bg-white rounded-lg shadow-md max-w-md mx-auto'>
                            <Text className='text-gray-500 text-sm block mb-2'>
                                Need help? Contact our support team
                            </Text>
                            <Text className='text-indigo-600 font-semibold'>
                                support@bankapp.com
                            </Text>
                        </div>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default NoPage;