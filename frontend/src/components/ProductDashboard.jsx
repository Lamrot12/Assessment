import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ProductDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/products');
      setProducts(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleQuantityChange = async (productId, operation, change) => {
    try {
      await axios.patch(`/api/products/${productId}/quantity`, {
        operation,
        change: parseInt(change)
      });
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update quantity');
      setTimeout(() => setError(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8 animate-fade-in">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#7dd3fc]"></div>
        <p className="mt-2 text-[#a0b4c4]">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      <h2 className="text-2xl lg:text-3xl font-bold text-[#e0e8f0] mb-6">Product Dashboard</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded">
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl p-8 text-center shadow-[0_0_20px_rgba(125,211,252,0.05)]">
          <p className="text-[#a0b4c4] text-lg">No products registered yet.</p>
          <p className="text-[#a0b4c4]/70 mt-2">Go to "Add Product" to register your first product.</p>
        </div>
      ) : (
        <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl overflow-hidden shadow-[0_0_20px_rgba(125,211,252,0.05)]">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-[#7dd3fc]/5 border-b border-[#7dd3fc]/10">
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">SKU</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Last Updated</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#7dd3fc]/5">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#7dd3fc]/5">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-mono text-sm bg-[#7dd3fc]/10 px-2 py-1 rounded text-[#7dd3fc]">{product.sku}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#e0e8f0]">
                      {product.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#a0b4c4]">
                      ${product.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        product.quantity > 10 ? 'bg-green-500/10 text-green-300 border border-green-500/20' :
                        product.quantity > 0 ? 'bg-yellow-500/10 text-yellow-300 border border-yellow-500/20' :
                        'bg-red-500/10 text-red-300 border border-red-500/20'
                      }`}>
                        {product.quantity} units
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#a0b4c4]">
                      {new Date(product.last_updated).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          defaultValue="1"
                          className="w-16 px-2 py-1 bg-[#7dd3fc]/5 border border-[#7dd3fc]/20 rounded text-sm text-[#e0e8f0] focus:outline-none focus:ring-2 focus:ring-[#7dd3fc]/50"
                          id={`change-${product.id}`}
                        />
                        <button
                          onClick={() => {
                            const input = document.getElementById(`change-${product.id}`);
                            handleQuantityChange(product.id, 'increase', input.value);
                          }}
                          className="bg-green-500/10 border border-green-500/30 text-green-300 px-3 py-1 rounded text-sm hover:bg-green-500/20"
                        >
                          +
                        </button>
                        <button
                          onClick={() => {
                            const input = document.getElementById(`change-${product.id}`);
                            handleQuantityChange(product.id, 'decrease', input.value);
                          }}
                          className="bg-red-500/10 border border-red-500/30 text-red-300 px-3 py-1 rounded text-sm hover:bg-red-500/20"
                          disabled={product.quantity === 0}
                        >
                          -
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDashboard;
