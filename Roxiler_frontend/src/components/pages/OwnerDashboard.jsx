import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function OwnerDashboard(){
  const [data, setData] = useState(null);

  useEffect(()=> { fetchData(); },[]);

  async function fetchData(){
    const res = await axios.get('/api/ratings/owner');
    setData(res.data);
  }

  return (
    <div>
      <h1 className="text-2xl mb-4">Owner Dashboard</h1>
      <div className="bg-white p-4 rounded shadow mb-4">
        <h3 className="font-semibold">Your Stores</h3>
        {data?.stores?.map(s=>(
          <div key={s.id} className="flex justify-between py-2 border-b">
            <div>{s.name}</div>
            <div>{(data.averages.find(a=>a.store_id===s.id)?.avg_rating) ?? '0.0'}</div>
          </div>
        ))}
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold">Ratings</h3>
        {data?.ratings?.map(r => (
          <div key={r.id} className="flex justify-between py-2 border-b">
            <div>
              <div className="font-medium">{r.user_name}</div>
              <div className="text-xs text-gray-500">{new Date(r.created_at).toLocaleString()}</div>
            </div>
            <div className="text-xl">{r.rating}★</div>
          </div>
        ))}
      </div>
    </div>
  );
}
