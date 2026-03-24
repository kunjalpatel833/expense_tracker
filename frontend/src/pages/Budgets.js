import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../utils/api';

const Budgets = () => {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ category: '', amount: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch all categories for the dropdown
  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories');
      setCategories(res.data);
      if (res.data.length > 0) {
        setForm(prev => ({ ...prev, category: res.data[0].name }));
      }
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  // Fetch budgets for the selected month
  const fetchBudgets = async (month) => {
    setLoading(true);
    try {
      const res = await API.get(`/budgets/${month}`);
      setBudgets(res.data);
    } catch (err) {
      setError('Failed to fetch budgets');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      fetchBudgets(selectedMonth);
    }
  }, [selectedMonth]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    try {
      await API.post('/budgets', {
        category: form.category,
        month: selectedMonth,
        amount: Number(form.amount)
      });
      setSuccessMsg('Budget configured successfully!');
      setForm({ ...form, amount: '' });
      fetchBudgets(selectedMonth);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set budget');
    }
  };

  const handleDelete = async (id) => {
    if(!window.confirm('Delete this budget?')) return;
    try {
      await API.delete(`/budgets/${id}`);
      fetchBudgets(selectedMonth);
    } catch (err) {
      setError('Failed to delete budget');
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div style={{ flex: 1, padding: '2rem', backgroundColor: '#f4f6fc', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
        
        <h2 style={{ color: '#333', marginBottom: '20px' }}>Budget Management</h2>
        
        {error && <p style={{ color: 'red' }}>{error}</p>}
        {successMsg && <p style={{ color: 'green' }}>{successMsg}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', alignItems: 'center', marginBottom: '40px' }}>
          
          <select 
            name="category" 
            value={form.category} 
            onChange={handleChange} 
            style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc', minWidth: '200px' }}
            required
          >
            <option value="" disabled>Select Category</option>
            {categories.map(c => (
              <option key={c._id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <input 
            type="month" 
            value={selectedMonth} 
            onChange={handleMonthChange} 
            style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
            required
          />

          <input 
            type="number" 
            name="amount" 
            placeholder="Budget Amount"
            value={form.amount} 
            onChange={handleChange} 
            style={{ padding: '10px', borderRadius: '5px', border: '1px solid #ccc', minWidth: '200px' }}
            required
          />

          <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
            Set Budget
          </button>
        </form>

        <h3 style={{ color: '#444', marginBottom: '20px' }}>
          Current Month Budgets ({selectedMonth})
        </h3>

        {loading ? (
          <p>Loading...</p>
        ) : budgets.length === 0 ? (
          <p style={{ color: '#666', marginTop: '30px' }}>No budgets set for this month. Set your first budget above!</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {budgets.map(budget => (
              <div key={budget._id} style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '1.1rem', color: '#333' }}>{budget.category}</strong>
                  <button onClick={() => handleDelete(budget._id)} style={{ padding: '4px 8px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                </div>
                <div style={{ fontSize: '1.5rem', color: '#007bff', fontWeight: 'bold' }}>
                  ₹{budget.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Budgets;
