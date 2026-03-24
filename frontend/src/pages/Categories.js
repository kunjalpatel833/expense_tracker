import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import API from '../utils/api';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', type: 'Expense', color: '#ff0000' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await API.get('/categories');
      setCategories(res.data);
    } catch (err) {
      setError('Failed to fetch categories');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/categories', form);
      setForm({ name: '', type: 'Expense', color: '#ff0000' });
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add category');
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      setError('Failed to delete category');
    }
  };

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="categories-content" style={{ flex: 1, padding: '2rem' }}>
        <h2>Category Management</h2>
        
        <form onSubmit={handleSubmit} style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            type="text"
            name="name"
            placeholder="Category Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <select name="type" value={form.type} onChange={handleChange} required>
            <option value="Expense">Expense</option>
            <option value="Income">Income</option>
          </select>
          <input
            type="color"
            name="color"
            value={form.color}
            onChange={handleChange}
            style={{ padding: '0', cursor: 'pointer', height: '35px', width: '50px' }}
          />
          <button type="submit">Add Category</button>
        </form>

        {error && <p style={{ color: 'red' }}>{error}</p>}
        {loading ? (
          <div>Loading...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Color</th>
                <th>Name</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td>
                    <div style={{ width: '20px', height: '20px', backgroundColor: cat.color, borderRadius: '50%' }}></div>
                  </td>
                  <td>{cat.name}</td>
                  <td>
                    <span className={`badge ${cat.type === 'Income' ? 'badge-success' : 'badge-danger'}`}>
                      {cat.type}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleDelete(cat._id)} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center' }}>No categories found. Let's add some!</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Categories;
