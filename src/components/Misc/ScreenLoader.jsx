import { Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';

const ScreenLoader = () => {
  const antIcon = (
    <LoadingOutlined
      style={{
        fontSize: 48,
        color: '#00A859',
      }}
      spin
    />
  );

  return (
    <div className='flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100'>
      <div className='text-center'>
        <Spin
          indicator={antIcon}
          size='large'
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        />
        <p className='mt-6 text-lg font-semibold text-gray-700'>Loading...</p>
        <p className='text-gray-500'>Please wait while we secure your session</p>
      </div>
    </div>
  );
};

export default ScreenLoader;