// import React, { useState, useEffect } from 'react';
// import { useLocation, useNavigate } from 'react-router-dom';
// import {
//    Table, Button, Card, Form, Input, Select, InputNumber,
//    Typography, message, Modal, Divider, Descriptions, Space
// } from 'antd';
// import {
//    PlusOutlined, ArrowLeftOutlined, UserOutlined, DeleteOutlined,
//    CloseOutlined
// } from '@ant-design/icons';
// import {
//    collection, addDoc, query, where, getDocs, deleteDoc, doc,
//    updateDoc, serverTimestamp, runTransaction
// } from 'firebase/firestore';
// import { db } from '../../../config/firebase';
// import { useAuth } from '../../../context/Auth';

// const { Title, Text } = Typography;
// const { Option } = Select;

// export default function Accounts() {
//    const navigate = useNavigate();
//    const location = useLocation();
//    const { currentUser } = useAuth();
//    const [mode, setMode] = useState('list'); // 'list' | 'create'
//    const [loading, setLoading] = useState(false);
//    const [accounts, setAccounts] = useState([]);

//    // Modal States
//    const [selectedAccount, setSelectedAccount] = useState(null);
//    const [detailsVisible, setDetailsVisible] = useState(false);
//    const [depositVisible, setDepositVisible] = useState(false);
//    const [withdrawVisible, setWithdrawVisible] = useState(false);
//    const [transactionAmount, setTransactionAmount] = useState(null);

//    useEffect(() => {
//       if (location.state?.action === 'create') {
//          setMode('create');
//       } else {
//          setMode('list');
//          fetchAccounts();
//       }
//    }, [location.state]);

//    const fetchAccounts = async () => {
//       if (!currentUser) return;
//       setLoading(true);
//       try {
//          const q = query(collection(db, "accounts"), where("userId", "==", currentUser.uid));
//          const querySnapshot = await getDocs(q);
//          const accs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
//          setAccounts(accs);
//       } catch (error) {
//          console.error("Error fetching accounts:", error);
//          message.error("Failed to fetch accounts");
//       } finally {
//          setLoading(false);
//       }
//    };

//    const handleCreateAccount = async (values) => {
//       setLoading(true);
//       try {
//          if (values.initialDeposit < 500) {
//             message.error("Minimum initial deposit is 500");
//             setLoading(false);
//             return;
//          }

//          const accountData = {
//             userId: currentUser.uid,
//             fullName: values.fullName,
//             cnic: values.cnic,
//             branchCode: values.branchCode,
//             accountNumber: values.accountNumber,
//             accountType: values.accountType,
//             balance: values.initialDeposit,
//             createdAt: new Date().toISOString()
//          };

//          const docRef = await addDoc(collection(db, "accounts"), accountData);

//          // Create initial transaction
//          await addDoc(collection(db, "transactions"), {
//             accountId: docRef.id,
//             userId: currentUser.uid,
//             type: 'Deposit',
//             amount: values.initialDeposit,
//             time: serverTimestamp(),
//             accountNumber: values.accountNumber,
//             accountType: values.accountType,
//             fullName: values.fullName
//          });

//          message.success("Account created successfully!");
//          setMode('list');
//          fetchAccounts();
//       } catch (error) {
//          console.error("Error creating account:", error);
//          message.error("Failed to create account: " + error.message);
//       } finally {
//          setLoading(false);
//       }
//    };

//    const handleDeleteAccount = async () => {
//       if (!selectedAccount) return;
//       try {
//          await deleteDoc(doc(db, "accounts", selectedAccount.id));
//          message.success("Account deleted successfully");
//          setDetailsVisible(false);
//          setSelectedAccount(null);
//          fetchAccounts();
//       } catch (error) {
//          message.error("Failed to delete account");
//       }
//    };

//    const handleTransaction = async (type) => {
//       if (!selectedAccount || !transactionAmount || transactionAmount <= 0) {
//          message.error("Please enter a valid amount");
//          return;
//       }

//       if (type === 'Withdraw' && selectedAccount.balance < transactionAmount) {
//          message.error(`Insufficient balance! You only have ${selectedAccount.balance}`);
//          return;
//       }

//       setLoading(true);
//       try {
//          await runTransaction(db, async (transaction) => {
//             const accountRef = doc(db, "accounts", selectedAccount.id);
//             const sfDoc = await transaction.get(accountRef);
//             if (!sfDoc.exists()) {
//                throw "Document does not exist!";
//             }

//             const newBalance = type === 'Deposit'
//                ? sfDoc.data().balance + transactionAmount
//                : sfDoc.data().balance - transactionAmount;

//             transaction.update(accountRef, { balance: newBalance });

//             const transactionData = {
//                accountId: selectedAccount.id,
//                userId: currentUser.uid,
//                type: type,
//                amount: transactionAmount,
//                time: serverTimestamp(),
//                accountNumber: selectedAccount.accountNumber,
//                accountType: selectedAccount.accountType,
//                fullName: selectedAccount.fullName
//             };

//             const newTransactionRef = doc(collection(db, "transactions"));
//             transaction.set(newTransactionRef, transactionData);
//          });

//          message.success(`${type} successful!`);
//          setDepositVisible(false);
//          setWithdrawVisible(false);
//          setTransactionAmount(null);

//          // Update local state to reflect change immediately in UI without full refetch if we wanted, 
//          // but refetch is safer for consistency
//          fetchAccounts();

//          // Update selected account balance for the modal view if it stays open
//          setSelectedAccount(prev => ({
//             ...prev,
//             balance: type === 'Deposit' ? prev.balance + transactionAmount : prev.balance - transactionAmount
//          }));

//       } catch (error) {
//          console.error("Transaction failed: ", error);
//          message.error("Transaction failed: " + error.message);
//       } finally {
//          setLoading(false);
//       }
//    };

//    // Columns for the table
//    const columns = [
//       { title: 'Branch Code', dataIndex: 'branchCode', key: 'branchCode' },
//       { title: 'Account #', dataIndex: 'accountNumber', key: 'accountNumber' },
//       { title: 'Name', dataIndex: 'fullName', key: 'fullName' },
//       { title: 'Registered', dataIndex: 'createdAt', key: 'createdAt', render: (text) => new Date(text).toLocaleDateString() },
//       { title: 'Type', dataIndex: 'accountType', key: 'accountType' },
//       { title: 'Balance', dataIndex: 'balance', key: 'balance', render: (val) => `${val} PKR` },
//       {
//          title: 'Details',
//          key: 'action',
//          render: (_, record) => (
//             <Button
//                type="primary"
//                onClick={(e) => { e.stopPropagation(); setSelectedAccount(record); setDetailsVisible(true); }}
//             >
//                Details
//             </Button>
//          ),
//       },
//    ];

//    if (mode === 'create') {
//       return (
//          <div className="container mx-auto p-6 max-w-2xl">
//             <Card title="Enter Account Details" extra={<Button onClick={() => setMode('list')}>Back to List</Button>}>
//                <Form layout="vertical" onFinish={handleCreateAccount}>
//                   <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
//                      <Input placeholder="Full Name" />
//                   </Form.Item>
//                   <Form.Item name="cnic" label="CNIC" rules={[{ required: true }]}>
//                      <Input placeholder="CNIC" />
//                   </Form.Item>
//                   <Form.Item name="branchCode" label="Branch Code (1-99)" rules={[{ required: true, pattern: /^[1-9][0-9]?$/ }]}>
//                      <Input placeholder="1-99" />
//                   </Form.Item>
//                   <Form.Item name="accountNumber" label="Account Number (14-16)" rules={[{ required: true, min: 14, max: 16 }]}>
//                      <Input placeholder="14-16 digits" />
//                   </Form.Item>
//                   <Form.Item name="accountType" label="Choose Account Type" rules={[{ required: true }]}>
//                      <Select placeholder="Select Type">
//                         <Option value="Current">Current</Option>
//                         <Option value="Saving">Saving</Option>
//                      </Select>
//                   </Form.Item>
//                   <Form.Item name="initialDeposit" label="Cash Deposit (Min 500)" rules={[{ required: true }]}>
//                      <InputNumber style={{ width: '100%' }} min={500} placeholder="Min 500" />
//                   </Form.Item>

//                   <div className="flex justify-between mt-6">
//                      <Button onClick={() => { setMode('list'); navigate('/dashboard'); }}>Back to Dashboard</Button>
//                      <Button type="primary" htmlType="submit" loading={loading}>Create Account</Button>
//                   </div>
//                </Form>
//             </Card>
//          </div>
//       );
//    }

//    return (
//       <div className="container mx-auto p-6">
//          <div className="flex justify-between items-center mb-6">
//             <div className="flex items-center gap-4">
//                <Button shape="circle" icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard')} />
//                <Title level={2} style={{ margin: 0 }}><UserOutlined /> Account</Title>
//             </div>
//             <Button type="primary" onClick={() => setMode('create')}>Create An Account</Button>
//          </div>

//          <Table
//             columns={columns}
//             dataSource={accounts}
//             rowKey="id"
//             loading={loading}
//             scroll={{ x: true }}
//          />

//          {/* Account Details Modal */}
//          <Modal
//             title={
//                <div className="flex justify-between items-center mr-8">
//                   <span>Account Details</span>
//                   <Button type="primary" danger onClick={handleDeleteAccount}>Delete</Button>
//                </div>
//             }
//             open={detailsVisible}
//             onCancel={() => setDetailsVisible(false)}
//             footer={[
//                <div className="flex justify-end gap-2" key="footer">
//                   <Button onClick={() => setWithdrawVisible(true)}>Withdraw</Button>
//                   <Button type="primary" onClick={() => setDepositVisible(true)}>Deposit</Button>
//                </div>
//             ]}
//             closeIcon={<CloseOutlined />}
//          >
//             {selectedAccount && (
//                <Descriptions column={1} bordered size="small">
//                   <Descriptions.Item label="Branch Code">{selectedAccount.branchCode}</Descriptions.Item>
//                   <Descriptions.Item label="Account #">{selectedAccount.accountNumber}</Descriptions.Item>
//                   <Descriptions.Item label="Name">{selectedAccount.fullName}</Descriptions.Item>
//                   <Descriptions.Item label="Registered">{new Date(selectedAccount.createdAt).toLocaleDateString()}</Descriptions.Item>
//                   <Descriptions.Item label="Type">{selectedAccount.accountType}</Descriptions.Item>
//                   <Descriptions.Item label="Balance">{selectedAccount.balance} PKR</Descriptions.Item>
//                </Descriptions>
//             )}
//          </Modal>

//          {/* Deposit Modal */}
//          <Modal
//             title="Deposit"
//             open={depositVisible}
//             onCancel={() => { setDepositVisible(false); setTransactionAmount(null); }}
//             onOk={() => handleTransaction('Deposit')}
//             okText="Deposit"
//             confirmLoading={loading}
//          >
//             <Form layout="vertical">
//                <Form.Item label="Price:">
//                   <InputNumber
//                      style={{ width: '100%' }}
//                      placeholder="Enter Your Price"
//                      value={transactionAmount}
//                      onChange={setTransactionAmount}
//                   />
//                </Form.Item>
//             </Form>
//          </Modal>

//          {/* Withdraw Modal */}
//          <Modal
//             title="Withdraw"
//             open={withdrawVisible}
//             onCancel={() => { setWithdrawVisible(false); setTransactionAmount(null); }}
//             onOk={() => handleTransaction('Withdraw')}
//             okText="Withdraw"
//             confirmLoading={loading}
//          >
//             <Form layout="vertical">
//                <Form.Item label="Price:" help={`Available Balance: ${selectedAccount?.balance || 0}`}>
//                   <InputNumber
//                      style={{ width: '100%' }}
//                      placeholder={`You can withdraw only ${selectedAccount?.balance || 0}`}
//                      value={transactionAmount}
//                      onChange={setTransactionAmount}
//                      max={selectedAccount?.balance}
//                   />
//                </Form.Item>
//             </Form>
//          </Modal>
//       </div>
//    );
// }


import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
   Table, Button, Card, Form, Input, Select, InputNumber,
   Typography, message, Modal, Divider, Descriptions, Space
} from 'antd';
import {
   PlusOutlined, ArrowLeftOutlined, UserOutlined, DeleteOutlined,
   CloseOutlined
} from '@ant-design/icons';
import {
   collection, addDoc, query, where, getDocs, deleteDoc, doc,
   updateDoc, serverTimestamp, runTransaction
} from 'firebase/firestore';
import { db } from '../../../config/firebase';
import { useAuth } from '../../../context/Auth';

const { Title, Text } = Typography;
const { Option } = Select;

export default function Accounts() {
   const navigate = useNavigate();
   const location = useLocation();
   const { currentUser } = useAuth();
   const [mode, setMode] = useState('list'); // 'list' | 'create'
   const [loading, setLoading] = useState(false);
   const [accounts, setAccounts] = useState([]);

   // Modal States
   const [selectedAccount, setSelectedAccount] = useState(null);
   const [detailsVisible, setDetailsVisible] = useState(false);
   const [depositVisible, setDepositVisible] = useState(false);
   const [withdrawVisible, setWithdrawVisible] = useState(false);
   const [transactionAmount, setTransactionAmount] = useState(null);

   useEffect(() => {
      if (location.state?.action === 'create') {
         setMode('create');
      } else {
         setMode('list');
         fetchAccounts();
      }
   }, [location.state]);

   const fetchAccounts = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
         const q = query(collection(db, "accounts"), where("userId", "==", currentUser.uid));
         const querySnapshot = await getDocs(q);
         const accs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
         setAccounts(accs);
      } catch (error) {
         console.error("Error fetching accounts:", error);
         message.error("Failed to fetch accounts");
      } finally {
         setLoading(false);
      }
   };

   const handleCreateAccount = async (values) => {
      setLoading(true);
      try {
         if (values.initialDeposit < 500) {
            message.error("Minimum initial deposit is 500");
            setLoading(false);
            return;
         }

         const accountData = {
            userId: currentUser.uid,
            fullName: values.fullName,
            cnic: values.cnic,
            branchCode: values.branchCode,
            accountNumber: values.accountNumber,
            accountType: values.accountType,
            balance: values.initialDeposit,
            createdAt: new Date().toISOString()
         };

         const docRef = await addDoc(collection(db, "accounts"), accountData);

         // Create initial transaction
         await addDoc(collection(db, "transactions"), {
            accountId: docRef.id,
            userId: currentUser.uid,
            type: 'Deposit',
            amount: values.initialDeposit,
            time: serverTimestamp(),
            accountNumber: values.accountNumber,
            accountType: values.accountType,
            fullName: values.fullName
         });

         message.success("Account created successfully!");
         setMode('list');
         fetchAccounts();
      } catch (error) {
         console.error("Error creating account:", error);
         message.error("Failed to create account: " + error.message);
      } finally {
         setLoading(false);
      }
   };

   const handleDeleteAccount = async () => {
      if (!selectedAccount) return;
      try {
         await deleteDoc(doc(db, "accounts", selectedAccount.id));
         message.success("Account deleted successfully");
         setDetailsVisible(false);
         setSelectedAccount(null);
         fetchAccounts();
      } catch (error) {
         message.error("Failed to delete account");
      }
   };

   const handleTransaction = async (type) => {
      const amount = Number(transactionAmount);
      const currentBalance = Number(selectedAccount?.balance);

      if (!selectedAccount || Number.isNaN(amount) || amount <= 0) {
         message.error("Please enter a valid amount");
         return;
      }

      if (type === 'Withdraw' && amount > currentBalance) {
         message.error(`Insufficient balance! Available balance is ${currentBalance} PKR`);
         return;
      }

      setLoading(true);
      try {
         await runTransaction(db, async (transaction) => {
            const accountRef = doc(db, "accounts", selectedAccount.id);
            const sfDoc = await transaction.get(accountRef);
            if (!sfDoc.exists()) {
               throw "Document does not exist!";
            }

            const newBalance = type === 'Deposit'
               ? sfDoc.data().balance + amount
               : sfDoc.data().balance - amount;

            transaction.update(accountRef, { balance: newBalance });

            const transactionData = {
               accountId: selectedAccount.id,
               userId: currentUser.uid,
               type: type,
               amount: amount,
               time: serverTimestamp(),
               accountNumber: selectedAccount.accountNumber,
               accountType: selectedAccount.accountType,
               fullName: selectedAccount.fullName
            };

            const newTransactionRef = doc(collection(db, "transactions"));
            transaction.set(newTransactionRef, transactionData);
         });

         message.success(`${type} successful!`);
         setDepositVisible(false);
         setWithdrawVisible(false);
         setTransactionAmount(null);

         fetchAccounts();

         setSelectedAccount(prev => ({
            ...prev,
            balance: type === 'Deposit' ? Number(prev.balance) + amount : Number(prev.balance) - amount
         }));

      } catch (error) {
         console.error("Transaction failed: ", error);
         message.error("Transaction failed: " + error.message);
      } finally {
         setLoading(false);
      }
   };

   // Columns for the table
   const columns = [
      { title: 'Branch Code', dataIndex: 'branchCode', key: 'branchCode' },
      { title: 'Account #', dataIndex: 'accountNumber', key: 'accountNumber' },
      { title: 'Name', dataIndex: 'fullName', key: 'fullName' },
      { title: 'Registered', dataIndex: 'createdAt', key: 'createdAt', render: (text) => new Date(text).toLocaleDateString() },
      { title: 'Type', dataIndex: 'accountType', key: 'accountType' },
      { title: 'Balance', dataIndex: 'balance', key: 'balance', render: (val) => `${val} PKR` },
      {
         title: 'Details',
         key: 'action',
         render: (_, record) => (
            <Button
               type="primary"
               onClick={(e) => { e.stopPropagation(); setSelectedAccount(record); setDetailsVisible(true); }}
            >
               Details
            </Button>
         ),
      },
   ];

   if (mode === 'create') {
      return (
         <div className="container mx-auto p-6 max-w-2xl">
            <Card title="Enter Account Details" extra={<Button onClick={() => setMode('list')}>Back to List</Button>}>
               <Form layout="vertical" onFinish={handleCreateAccount}>
                  <Form.Item name="fullName" label="Full Name" rules={[{ required: true }]}>
                     <Input placeholder="Full Name" />
                  </Form.Item>
                  <Form.Item name="cnic" label="CNIC" rules={[{ required: true }]}>
                     <Input placeholder="CNIC" />
                  </Form.Item>
                  <Form.Item name="branchCode" label="Branch Code (1-99)" rules={[{ required: true, pattern: /^[1-9][0-9]?$/ }]}>
                     <Input placeholder="1-99" />
                  </Form.Item>
                  <Form.Item name="accountNumber" label="Account Number (14-16)" rules={[{ required: true, min: 14, max: 16 }]}>
                     <Input placeholder="14-16 digits" />
                  </Form.Item>
                  <Form.Item name="accountType" label="Choose Account Type" rules={[{ required: true }]}>
                     <Select placeholder="Select Type">
                        <Option value="Current">Current</Option>
                        <Option value="Saving">Saving</Option>
                     </Select>
                  </Form.Item>
                  <Form.Item 
                     name="initialDeposit" 
                     label="Cash Deposit (Min 500)" 
                     rules={[
                        { required: true, message: 'Please enter initial deposit' },
                        { 
                           type: 'number', 
                           min: 500, 
                           message: 'Minimum initial deposit is 500 PKR' 
                        }
                     ]}
                  >
                     <InputNumber 
                        style={{ width: '100%' }} 
                        placeholder="Enter amount (Min 500 PKR)" 
                     />
                  </Form.Item>

                  <div className="flex justify-between mt-6">
                     <Button onClick={() => { setMode('list'); navigate('/dashboard'); }}>Back to Dashboard</Button>
                     <Button type="primary" htmlType="submit" loading={loading}>Create Account</Button>
                  </div>
               </Form>
            </Card>
         </div>
      );
   }

   return (
      <div className="container mx-auto p-6">
         <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
               <Button shape="circle" icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard')} />
               <Title level={2} style={{ margin: 0 }}><UserOutlined /> Account</Title>
            </div>
            <Button type="primary" onClick={() => setMode('create')}>Create An Account</Button>
         </div>

         <Table
            columns={columns}
            dataSource={accounts}
            rowKey="id"
            loading={loading}
            scroll={{ x: true }}
         />

         {/* Account Details Modal */}
         <Modal
            title={
               <div className="flex justify-between items-center mr-8">
                  <span>Account Details</span>
                  <Button type="primary" danger onClick={handleDeleteAccount}>Delete</Button>
               </div>
            }
            open={detailsVisible}
            onCancel={() => setDetailsVisible(false)}
            footer={[
               <div className="flex justify-end gap-2" key="footer">
                  <Button onClick={() => setWithdrawVisible(true)}>Withdraw</Button>
                  <Button type="primary" onClick={() => setDepositVisible(true)}>Deposit</Button>
               </div>
            ]}
            closeIcon={<CloseOutlined />}
         >
            {selectedAccount && (
               <Descriptions column={1} bordered size="small">
                  <Descriptions.Item label="Branch Code">{selectedAccount.branchCode}</Descriptions.Item>
                  <Descriptions.Item label="Account #">{selectedAccount.accountNumber}</Descriptions.Item>
                  <Descriptions.Item label="Name">{selectedAccount.fullName}</Descriptions.Item>
                  <Descriptions.Item label="Registered">{new Date(selectedAccount.createdAt).toLocaleDateString()}</Descriptions.Item>
                  <Descriptions.Item label="Type">{selectedAccount.accountType}</Descriptions.Item>
                  <Descriptions.Item label="Balance">{selectedAccount.balance} PKR</Descriptions.Item>
               </Descriptions>
            )}
         </Modal>

         {/* Deposit Modal */}
         <Modal
            title="Deposit"
            open={depositVisible}
            onCancel={() => { setDepositVisible(false); setTransactionAmount(null); }}
            onOk={() => handleTransaction('Deposit')}
            okText="Deposit"
            confirmLoading={loading}
         >
            <Form layout="vertical">
               <Form.Item label="Price:">
                  <InputNumber
                     style={{ width: '100%' }}
                     placeholder="Enter Your Price"
                     value={transactionAmount}
                     onChange={setTransactionAmount}
                  />
               </Form.Item>
            </Form>
         </Modal>

         {/* Withdraw Modal */}
         <Modal
            title="Withdraw"
            open={withdrawVisible}
            onCancel={() => { setWithdrawVisible(false); setTransactionAmount(null); }}
            onOk={() => handleTransaction('Withdraw')}
            okText="Withdraw"
            confirmLoading={loading}
         >
            <Form layout="vertical">
               <Form.Item label="Price:" help={`Available Balance: ${selectedAccount?.balance || 0}`}>
                  <InputNumber
                     style={{ width: '100%' }}
                     placeholder={`You can withdraw only ${selectedAccount?.balance || 0}`}
                     value={transactionAmount}
                     onChange={setTransactionAmount}
                     min={1}
                     step={1}
                  />
               </Form.Item>
            </Form>
         </Modal>
      </div>
   );
}