import React, { useState } from 'react';
import axios from 'axios';

function UserRegistration({ onSuccess }) {
  const [formData, setFormData] = useState({
    email: '',
    full_name: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [users, setUsers] = useState([]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('/api/users', formData);
      setSuccess('User registered successfully!');
      setFormData({ email: '', full_name: '' });
      fetchUsers();
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register user');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    }
  };

  React.useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h2 className="text-3xl font-bold text-[#e0e8f0] mb-6">User Registration</h2>
      
      <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl p-6 mb-6 shadow-[0_0_20px_rgba(125,211,252,0.05)]">
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-[#a0b4c4] text-sm font-bold mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 text-[#e0e8f0] placeholder-[#a0b4c4]"
              placeholder="user@example.com"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-[#a0b4c4] text-sm font-bold mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 text-[#e0e8f0] placeholder-[#a0b4c4]"
              placeholder="John Doe"
              required
            />
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 text-green-300 rounded">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#7dd3fc]/10 border border-[#7dd3fc]/30 text-[#7dd3fc] py-2 px-4 rounded-md hover:bg-[#7dd3fc]/20 transition duration-200 font-medium"
          >
            Register User
          </button>
        </form>
      </div>

      <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl p-6 shadow-[0_0_20px_rgba(125,211,252,0.05)]">
        <h3 className="text-xl font-bold text-[#e0e8f0] mb-4">Registered Users</h3>
        {users.length === 0 ? (
          <p className="text-[#a0b4c4]">No users registered yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-[#7dd3fc]/5 border-b border-[#7dd3fc]/10">
                  <th className="px-4 py-2 text-left text-[#a0b4c4] text-xs uppercase tracking-wider">ID</th>
                  <th className="px-4 py-2 text-left text-[#a0b4c4] text-xs uppercase tracking-wider">Email</th>
                  <th className="px-4 py-2 text-left text-[#a0b4c4] text-xs uppercase tracking-wider">Full Name</th>
                  <th className="px-4 py-2 text-left text-[#a0b4c4] text-xs uppercase tracking-wider">Created At</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-[#7dd3fc]/5 hover:bg-[#7dd3fc]/5">
                    <td className="px-4 py-2 text-[#e0e8f0]">{user.id}</td>
                    <td className="px-4 py-2 text-[#e0e8f0]">{user.email}</td>
                    <td className="px-4 py-2 text-[#e0e8f0]">{user.full_name}</td>
                    <td className="px-4 py-2 text-[#a0b4c4]">{new Date(user.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserRegistration;
