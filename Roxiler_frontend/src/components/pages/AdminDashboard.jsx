import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ userQ:'', storeQ:'' });

  useEffect(()=> {
    fetchCounts();
    fetchUsers();
    fetchStores();
  }, []);

  async function fetchCounts() {
    const res = await axios.get('/api/admin/counts');
    setCounts(res.data);
  }
  async function fetchUsers() {
    const res = await axios.get('/api/admin/users', { params: { qname: filters.userQ }});
    setUsers(res.data.data);
  }
  async function fetchStores() {
    const res = await axios.get('/api/admin/stores', { params: { qname: filters.storeQ }});
    setStores(res.data.data);
  }

  return (
    <div>
      <h1 className="text-2xl mb-4">Admin Dashboard</h1>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Users</div>
          <div className="text-3xl">{counts?.total_users ?? '—'}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Stores</div>
          <div className="text-3xl">{counts?.total_stores ?? '—'}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Ratings</div>
          <div className="text-3xl">{counts?.total_ratings ?? '—'}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Users</h3>
          <input placeholder="Filter by name/email" value={filters.userQ} onChange={e=>setFilters({...filters, userQ:e.target.value})} className="w-full p-2 border rounded mb-2"/>
          <button onClick={fetchUsers} className="px-3 py-1 bg-blue-600 text-white rounded mb-3">Filter</button>
          <div>
            {users.map(u => (
              <div key={u.id} className="flex justify-between py-2 border-b">
                <div>
                  <div className="font-medium">{u.name}</div>
                  <div className="text-xs text-gray-500">{u.email} • {u.role}</div>
                </div>
                <div>{u.address}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Stores</h3>
          <input placeholder="Filter by name/address" value={filters.storeQ} onChange={e=>setFilters({...filters, storeQ:e.target.value})} className="w-full p-2 border rounded mb-2"/>
          <button onClick={fetchStores} className="px-3 py-1 bg-blue-600 text-white rounded mb-3">Filter</button>
          <div>
            {stores.map(s => (
              <div key={s.id} className="flex justify-between py-2 border-b">
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-xs text-gray-500">{s.email}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{s.avg_rating}</div>
                  <div className="text-xs text-gray-500">{s.rating_count} ratings</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
