import React, { useState, useEffect } from 'react';
import {
  Table, Button, Typography, message, Modal, Descriptions
} from 'antd';
import {
  ArrowLeftOutlined, SwapOutlined, CloseOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import { useAuth } from '../../../context/Auth';

const { Title } = Typography;

export default function Transactions() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [detailsVisible, setDetailsVisible] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, [currentUser]);

  const fetchTransactions = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      // Note: Composite index might be required for filtering by userId and sorting by time.
      // If index is missing, Firestore will return an error with a link to create it.
      // For now, let's try just filtering, or client-side sorting if needed to avoid index issues immediately,
      // but orderBy is better.
      const q = query(
        collection(db, "transactions"),
        where("userId", "==", currentUser.uid),
        orderBy("time", "desc")
      );
      const querySnapshot = await getDocs(q);
      const txs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(txs);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      // Fallback for missing index: fetch then sort
      if (error.code === 'failed-precondition') {
        try {
          const q = query(
            collection(db, "transactions"),
            where("userId", "==", currentUser.uid)
          );
          const querySnapshot = await getDocs(q);
          const txs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          txs.sort((a, b) => b.time?.seconds - a.time?.seconds);
          setTransactions(txs);
        } catch (fallbackError) {
          message.error("Failed to fetch transactions");
        }
      } else {
        message.error("Failed to fetch transactions");
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'Transaction Id', dataIndex: 'id', key: 'id', ellipsis: true },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      render: (ts) => ts ? new Date(ts.seconds * 1000).toLocaleString() : 'N/A'
    },
    { title: 'Account No#', dataIndex: 'accountNumber', key: 'accountNumber' },
    { title: 'Type', dataIndex: 'accountType', key: 'accountType' },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (val, record) => <span style={{ color: record.type === 'Deposit' ? 'green' : 'red' }}>{val}</span>
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          onClick={() => { setSelectedTransaction(record); setDetailsVisible(true); }}
        >
          Details
        </Button>
      ),
    },
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center gap-4 mb-6">
        <Button shape="circle" icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard')} />
        <Title level={2} style={{ margin: 0 }}><SwapOutlined /> Transactions</Title>
      </div>

      <Table
        columns={columns}
        dataSource={transactions}
        rowKey="id"
        loading={loading}
        scroll={{ x: true }}
      />

      {/* Transaction Details Modal */}
      <Modal
        title="Transaction Details"
        open={detailsVisible}
        onCancel={() => setDetailsVisible(false)}
        footer={null}
        closeIcon={<CloseOutlined />}
      >
        {selectedTransaction && (
          <Descriptions column={1} bordered size="small" labelStyle={{ fontWeight: 'bold' }}>
            <Descriptions.Item label="Account No#">{selectedTransaction.accountNumber}</Descriptions.Item>
            <Descriptions.Item label="Name">{selectedTransaction.fullName}</Descriptions.Item>
            <Descriptions.Item label="Time">{selectedTransaction.time ? new Date(selectedTransaction.time.seconds * 1000).toLocaleString() : 'N/A'}</Descriptions.Item>
            <Descriptions.Item label="Type">{selectedTransaction.accountType}</Descriptions.Item>
            <Descriptions.Item label="Amount">{selectedTransaction.amount}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
