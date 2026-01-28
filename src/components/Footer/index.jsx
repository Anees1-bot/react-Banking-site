import React from 'react';
import { Layout } from 'antd';

const { Footer: AntFooter } = Layout;

export default function Footer() {
  return (
    <AntFooter className="text-center bg-gray-900 text-white mt-auto w-full">
      ©{new Date().getFullYear()} All rights reserved.
    </AntFooter>
  );
}
