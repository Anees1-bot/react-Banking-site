import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button, Layout, Menu, Drawer } from 'antd';
import { MenuOutlined, UserOutlined, DashboardOutlined, HomeOutlined, SwapOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/Auth';

const { Header } = Layout;

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  const menuItems = [
    { key: 'home', icon: <HomeOutlined />, label: <Link to="/">Home</Link> },
    ...(currentUser ? [
      { key: 'dashboard', icon: <DashboardOutlined />, label: <Link to="/dashboard">Dashboard</Link> },
      { key: 'account', icon: <UserOutlined />, label: <Link to="/account">Account</Link> },
      { key: 'transaction', icon: <SwapOutlined />, label: <Link to="/transaction">Transaction</Link> },
    ] : [])
  ];

  // Get the current selected key based on the route
  const getSelectedKey = () => {
    const pathname = location.pathname;
    if (pathname === '/') return ['home'];
    if (pathname === '/dashboard') return ['dashboard'];
    if (pathname === '/account') return ['account'];
    if (pathname === '/transaction') return ['transaction'];
    return ['home'];
  };

  return (
    <Header className="bg-white flex items-center justify-between px-6 shadow-md z-50 sticky top-0">
      <div className="flex items-center">
        <Link to="/" className="text-2xl font-bold text-primary mr-8 tracking-tighter">HBL BANK</Link>
      </div>

      {/* Desktop Menu */}
      <div className="hidden md:flex flex-1 items-center justify-between">
        <Menu
          mode="horizontal"
          selectedKeys={getSelectedKey()}
          className="border-none flex-1 min-w-0"
          items={menuItems}
          style={{ lineHeight: '64px', fontSize: '16px' }}
        />
        <div className="ml-4 flex gap-2">
          {currentUser ? (
            <Button type="primary" danger onClick={handleLogout}>
              Logout
            </Button>
          ) : (
            <>
              <Button type="default" className="border-primary text-primary" onClick={() => document.getElementById('login-section')?.scrollIntoView({ behavior: 'smooth' })}>Login</Button>
              <Button type="primary" className="bg-primary" onClick={() => document.getElementById('login-section')?.scrollIntoView({ behavior: 'smooth' })}>Signup</Button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden">
        <Button icon={<MenuOutlined />} onClick={() => setMobileMenuOpen(true)} />
      </div>

      {/* Mobile Drawer */}
      <Drawer
        title="Menu"
        placement="right"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
      >
        <Menu
          mode="vertical"
          selectedKeys={getSelectedKey()}
          items={menuItems}
          className="border-none"
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className="mt-4 flex flex-col gap-2 p-4">
          {currentUser ? (
            <Button type="primary" danger block onClick={() => { handleLogout(); setMobileMenuOpen(false); }}>Logout</Button>
          ) : (
            <>
              <Button type="default" block className="border-primary text-primary" onClick={() => { setMobileMenuOpen(false); document.getElementById('login-section')?.scrollIntoView({ behavior: 'smooth' }) }}>Login</Button>
              <Button type="primary" block className="bg-primary" onClick={() => { setMobileMenuOpen(false); document.getElementById('login-section')?.scrollIntoView({ behavior: 'smooth' }) }}>Signup</Button>
              {/* console.log("Login and Signup buttons are commented out in mobile drawer.") */}
            </>
          )}
        </div>
      </Drawer>
    </Header>
  );
}
