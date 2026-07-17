import React, { useState } from 'react';
import axios from 'axios';

function ProductRegistration({ onSuccess, inline = false }) {
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    price: '',
    quantity: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity)
    };

    try {
      const response = await axios.post('/api/products', payload);
      setSuccess('Product registered successfully!');
      setFormData({ sku: '', name: '', price: '', quantity: '' });
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register product');
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <label className="block text-[#a0b4c4] text-sm font-bold mb-2">
          SKU (Stock Keeping Unit)
        </label>
        <input
          type="text"
          name="sku"
          value={formData.sku}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 text-[#e0e8f0] placeholder-[#a0b4c4]"
          placeholder="PROD-001"
          required
        />
      </div>
      
      <div className="mb-4">
        <label className="block text-[#a0b4c4] text-sm font-bold mb-2">
          Product Name
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full px-3 py-2 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 text-[#e0e8f0] placeholder-[#a0b4c4]"
          placeholder="Product Name"
          required
        />
      </div>

      <div className="mb-4">
        <label className="block text-[#a0b4c4] text-sm font-bold mb-2">
          Price ($)
        </label>
        <input
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
          step="0.01"
          min="0"
          className="w-full px-3 py-2 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 text-[#e0e8f0] placeholder-[#a0b4c4]"
          placeholder="29.99"
          required
        />
      </div>

      <div className="mb-4">
        <label className="block text-[#a0b4c4] text-sm font-bold mb-2">
          Initial Quantity
        </label>
        <input
          type="number"
          name="quantity"
          value={formData.quantity}
          onChange={handleChange}
          min="0"
          className="w-full px-3 py-2 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded-md focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50 text-[#e0e8f0] placeholder-[#a0b4c4]"
          placeholder="100"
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
        Register Product
      </button>
    </form>
  );

  if (inline) {
    return formContent;
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h2 className="text-3xl font-bold text-[#e0e8f0] mb-6">Product Registration</h2>
      
      <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl p-6 shadow-[0_0_20px_rgba(125,211,252,0.05)]">
        {formContent}
      </div>
    </div>
  );
}

export default ProductRegistration;
