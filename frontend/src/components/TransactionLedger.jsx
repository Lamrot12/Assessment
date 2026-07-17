import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TransactionLedger() {
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTransactions = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/transactions?page=${page}&limit=${pagination.limit}`);
      setTransactions(response.data.transactions);
      setPagination(response.data.pagination);
      setError('');
    } catch (err) {
      setError('Failed to fetch transactions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(1);
  }, []);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchTransactions(newPage);
    }
  };

  const getChangeTypeColor = (type) => {
    switch (type) {
      case 'INCREASE':
        return 'bg-green-500/10 text-green-300 border border-green-500/20';
      case 'DECREASE':
        return 'bg-red-500/10 text-red-300 border border-red-500/20';
      case 'INITIAL':
        return 'bg-blue-500/10 text-blue-300 border border-blue-500/20';
      default:
        return 'bg-gray-500/10 text-gray-300 border border-gray-500/20';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8 animate-fade-in">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[#7dd3fc]"></div>
        <p className="mt-2 text-[#a0b4c4]">Loading transactions...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto animate-fade-in">
      <h2 className="text-3xl font-bold text-[#e0e8f0] mb-6">Transaction Ledger</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded">
          {error}
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl p-8 text-center shadow-[0_0_20px_rgba(125,211,252,0.05)]">
          <p className="text-[#a0b4c4] text-lg">No transactions recorded yet.</p>
          <p className="text-[#a0b4c4]/70 mt-2">Transactions will appear here when you modify product quantities.</p>
        </div>
      ) : (
        <>
          <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl overflow-hidden mb-4 shadow-[0_0_20px_rgba(125,211,252,0.05)]">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-[#7dd3fc]/5 border-b border-[#7dd3fc]/10">
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">SKU</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Change</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Previous</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">New</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#a0b4c4] uppercase tracking-wider">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#7dd3fc]/5">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-[#7dd3fc]/5">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#a0b4c4]">
                        #{transaction.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm bg-[#7dd3fc]/10 px-2 py-1 rounded text-[#7dd3fc]">{transaction.product_sku}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getChangeTypeColor(transaction.change_type)}`}>
                          {transaction.change_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={transaction.quantity_change > 0 ? 'text-green-300' : 'text-red-300'}>
                          {transaction.quantity_change > 0 ? '+' : ''}{transaction.quantity_change}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#a0b4c4]">
                        {transaction.previous_quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-[#e0e8f0]">
                        {transaction.new_quantity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#a0b4c4]">
                        {new Date(transaction.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="bg-[#0f1524]/60 backdrop-blur-xl border border-[#7dd3fc]/10 rounded-2xl p-4 flex items-center justify-between shadow-[0_0_20px_rgba(125,211,252,0.05)]">
              <div className="text-sm text-[#a0b4c4]">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} transactions
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page === 1}
                  className="px-4 py-2 bg-[#7dd3fc]/10 border border-[#7dd3fc]/30 text-[#7dd3fc] rounded hover:bg-[#7dd3fc]/20 disabled:bg-gray-500/10 disabled:border-gray-500/20 disabled:text-gray-500 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-[#a0b4c4]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page === pagination.totalPages}
                  className="px-4 py-2 bg-[#7dd3fc]/10 border border-[#7dd3fc]/30 text-[#7dd3fc] rounded hover:bg-[#7dd3fc]/20 disabled:bg-gray-500/10 disabled:border-gray-500/20 disabled:text-gray-500 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default TransactionLedger;
