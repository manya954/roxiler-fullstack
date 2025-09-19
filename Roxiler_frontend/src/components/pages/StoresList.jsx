import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../auth/AuthProvider';

export default function StoresList() {
  const { user } = useContext(AuthContext);
  const [q, setQ] = useState('');
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState({}); // { storeId: rating }

  useEffect(()=> { fetchStores(); }, []);

  async function fetchStores() {
    setLoading(true);
    try {
      const res = await axios.get('/api/stores', { params: { q }});
      setStores(res.data.data);
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  }

  async function submitRating(storeId, rating) {
    try {
      const res = await axios.post('/api/ratings', { store_id: storeId, rating });
      // update local row
      setStores(s => s.map(st => st.id === storeId ? { ...st, user_rating: res.data.rating } : st));
    } catch (err) {
      alert(err.response?.data?.error || 'Error');
    }
  }

  return (
    <div>
      <h1 className="text-2xl mb-4">Stores</h1>
      <div className="flex gap-2 mb-4">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name or address" className="flex-1 p-2 border rounded"/>
        <button onClick={fetchStores} className="px-4 py-2 bg-blue-600 text-white rounded">Search</button>
      </div>

      {loading ? <div>Loading...</div> : (
        <div className="grid md:grid-cols-2 gap-4">
          {stores.map(store => (
            <div key={store.id} className="bg-white p-4 rounded shadow">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{store.name}</h3>
                  <div className="text-sm text-gray-500">{store.address}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm">Overall: <strong>{store.overall_rating ?? 0}</strong></div>
                  <div className="text-sm">Your rating: <strong>{store.user_rating ?? '-'}</strong></div>
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                {[1,2,3,4,5].map(i =>
                  <button
                    key={i}
                    onClick={() => submitRating(store.id, i)}
                    className={`px-3 py-1 rounded border ${store.user_rating === i ? 'bg-yellow-200' : ''}`}
                  >{i}★</button>
                )}
                {store.user_rating && <button onClick={()=>submitRating(store.id, store.user_rating)} className="ml-auto text-sm text-gray-600">Update</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
