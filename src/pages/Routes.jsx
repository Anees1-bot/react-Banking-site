import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, Layout } from 'antd';
import Navbar from './components/Header/Navbar';
import Footer from './components/Footer';
import Home from './pages/Frontend/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import NoPage from '../components/Misc/NoPage';
import ScreenLoader from '../components/Misc/ScreenLoader';
import { AuthProvider } from './context/Auth';
import ProtectedRoute from './components/Misc/ProtectedRoute';

import Dashboard from './pages/Frontend/Dashboard/Home';
import Account from './pages/Frontend/Account';
import Transaction from './pages/Frontend/Transaction';

const { Content } = Layout;

function App() {
    return (
        <ConfigProvider
            theme={{
                token: {
                    colorPrimary: '#00A859',
                    borderRadius: 8,
                },
            }}
        >
            <Router>
                <AuthProvider>
                    <Layout className="min-h-screen flex flex-col bg-gray-50 text-slate-900">
                        <Navbar />
                        <Content className="flex-grow flex flex-col">
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />

                                {/* Protected Routes */}
                                <Route
                                    path="/dashboard"
                                    element={
                                        <ProtectedRoute>
                                            <Dashboard />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/account"
                                    element={
                                        <ProtectedRoute>
                                            <Account />
                                        </ProtectedRoute>
                                    }
                                />
                                <Route
                                    path="/transaction"
                                    element={
                                        <ProtectedRoute>
                                            <Transaction />
                                        </ProtectedRoute>
                                    }
                                />

                                {/* 404 Not Found Route - Must be last */}
                                <Route path="*" element={<NoPage />} />
                            </Routes>
                        </Content>
                        <Footer />
                    </Layout>
                </AuthProvider>
            </Router>
        </ConfigProvider>
    );
}

export default App;