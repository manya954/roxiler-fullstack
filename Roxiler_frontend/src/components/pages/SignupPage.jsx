import React, { useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../auth/AuthProvider';
import { useNavigate } from 'react-router-dom';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [err, setErr] = useState(null);

  const validate = () => {
    if (form.name.length < 20 || form.name.length > 60) return 'Name must be 20–60 chars';
    if (form.address.length > 400) return 'Address max 400 chars';
    if (!PASSWORD_REGEX.test(form.password)) return 'Password must be 8–16 chars, include uppercase and special char';
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) return setErr(v);
    try {
      const res = await axios.post('/api/auth/signup', form);
      login(res.data);
      navigate('/stores');
    } catch (err) {
      setErr(err.response?.data?.error || 'Server error');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl mb-4">Sign up</h2>
      {err && <div className="text-red-600 mb-2">{err}</div>}
      <form onSubmit={submit} className="space-y-3">
        <input placeholder="Full name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="w-full p-2 border rounded" />
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} className="w-full p-2 border rounded" />
        <textarea placeholder="Address" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} className="w-full p-2 border rounded" />
        <input type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})} className="w-full p-2 border rounded"/>
        <button className="w-full bg-green-600 text-white py-2 rounded">Create account</button>
      </form>
    </div>
  );
}
