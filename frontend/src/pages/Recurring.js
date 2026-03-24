import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../utils/api';

const Recurring = () => {
  const [rules, setRules] = useState([]);
  const [form, setForm] = useState({
    title: '',
    type: 'Expense',
    amount: '',
    category: '',
    cadence: 'Monthly',
    startDate: '',
    notes: ''
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchRules = async () => {
    setLoading(true);
    try {
      const res = await API.get('/recurring');
      setRules(res.data);
    } catch (err) {
      setError('Failed to fetch recurring rules');
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.log('Failed to fetch categories');
    }
  };

  useEffect(() => {
    fetchRules();
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await API.post('/recurring', {
        ...form,
        amount: Number(form.amount)
      });
      setForm({ ...form, title: '', amount: '', notes: '', startDate: '' });
      setSuccessMsg('Recurring rule created successfully!');
      fetchRules();
    } catch (err) {
      setError('Failed to create recurring rule');
    }
  };

  const handleGenerate = async () => {
    setError('');
    setSuccessMsg('');
    try {
      const res = await API.post('/recurring/generate');
      setSuccessMsg(res.data.message || 'Transactions generated safely.');
      fetchRules();
    } catch (err) {
      setError('Failed to generate transactions');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'Active' ? 'Paused' : 'Active';
      await API.put(`/recurring/${id}`, { status: newStatus });
      fetchRules();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Are you sure you want to delete this rule?')) return;
    try {
      await API.delete(`/recurring/${id}`);
      fetchRules();
    } catch (err) {
      setError('Failed to delete rule');
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="recurring-content" style={{ flex: 1, padding: '2rem', backgroundColor: '#f8f9fa', minHeight: '100vh' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Recurring Transactions</h2>
          <button 
            onClick={handleGenerate} 
            style={{ padding: '10px 15px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Generate Due Transactions
          </button>
        </div>

        {error && <p style={{ color: 'red' }}>{error}</p>}
        {successMsg && <p style={{ color: 'green' }}>{successMsg}</p>}

        <form onSubmit={handleSubmit} style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
          <input type="text" name="title" placeholder="Transaction Title" value={form.title} onChange={handleChange} required style={{ flex: '1 1 200px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          
          <select name="type" value={form.type} onChange={handleChange} required style={{ flex: '1 1 150px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>

          <input type="number" name="amount" placeholder="Amount" value={form.amount} onChange={handleChange} required style={{ flex: '1 1 150px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />
          
          <select name="category" value={form.category} onChange={handleChange} required style={{ flex: '1 1 200px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <option value="" disabled>Select Category</option>
            {categories.map(c => (
              <option key={c._id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <input type="date" name="startDate" value={form.startDate} onChange={handleChange} required style={{ flex: '1 1 150px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />

          <select name="cadence" value={form.cadence} onChange={handleChange} required style={{ flex: '1 1 150px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>

          <input type="text" name="notes" placeholder="Notes (optional)" value={form.notes} onChange={handleChange} style={{ flex: '1 1 200px', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }} />

          <button type="submit" style={{ flex: '1 1 150px', padding: '10px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Create Rule
          </button>
        </form>

        <h3>Recurring Rules</h3>
        {loading ? (
          <p>Loading...</p>
        ) : rules.length === 0 ? (
          <p>No recurring rules found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {rules.map(rule => (
              <div key={rule._id} style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ margin: '0 0 10px 0' }}>{rule.title}</h4>
                    <p style={{ margin: '5px 0', fontSize: '14px', color: '#555' }}>
                      <strong>Type:</strong> {rule.type.toLowerCase()} &nbsp;&nbsp;
                      <strong>Amount:</strong> ₹{rule.amount} &nbsp;&nbsp;
                      <strong>Cadence:</strong> {rule.cadence.toLowerCase()} &nbsp;&nbsp;
                      <strong>Category:</strong> {rule.category}
                    </p>
                    <p style={{ margin: '5px 0', fontSize: '14px', color: '#555' }}>
                      <strong>Start Date:</strong> {new Date(rule.startDate).toLocaleDateString()} &nbsp;&nbsp;
                      <strong>Next Run:</strong> {new Date(rule.nextRunDate).toLocaleDateString()}
                    </p>
                    {rule.notes && <p style={{ margin: '5px 0', fontSize: '13px', fontStyle: 'italic', color: '#888' }}>Notes: {rule.notes}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <span style={{ 
                      padding: '5px 10px', 
                      borderRadius: '15px', 
                      fontSize: '12px', 
                      fontWeight: 'bold',
                      backgroundColor: rule.status === 'Active' ? '#28a745' : '#dc3545',
                      color: 'white'
                    }}>
                      {rule.status}
                    </span>
                    <button 
                      onClick={() => toggleStatus(rule._id, rule.status)}
                      style={{ padding: '5px 10px', borderRadius: '4px', border: '1px solid #ccc', background: '#f8f9fa', cursor: 'pointer' }}>
                      {rule.status === 'Active' ? 'Pause' : 'Activate'}
                    </button>
                    <button 
                      onClick={() => handleDelete(rule._id)}
                      style={{ padding: '5px 10px', borderRadius: '4px', border: 'none', background: '#dc3545', color: '#fff', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Recurring;
