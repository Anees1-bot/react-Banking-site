import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, Layout } from 'antd';
import Navbar from './components/Header/Navbar';
import Footer from './components/Footer';
import Home from './pages/Frontend/Home';
import { AuthProvider } from './context/Auth';
import ProtectedRoute from './components/Misc/ProtectedRoute';
import './App.css';

import Dashboard from './pages/Frontend/Dashboard/Home';
import Accounts from './pages/Frontend/Account';
import Transactions from './pages/Frontend/Transaction';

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
                    <div className="app-container">
                        <Layout className="app-layout">
                            <Navbar />
                            <Content className="app-content">
                                <Routes>
                                    <Route path="/" element={<Home />} />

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
                                                <Accounts />
                                            </ProtectedRoute>
                                        }
                                    />
                                    <Route
                                        path="/transaction"
                                        element={
                                            <ProtectedRoute>
                                                <Transactions />
                                            </ProtectedRoute>
                                        }
                                    />

                                </Routes>
                            </Content>
                            <Footer />
                        </Layout>
                    </div>
                </AuthProvider>
            </Router>
        </ConfigProvider>
    );
}

export default App;
