import { useState } from 'react';
import { api, useData, values } from './api';
export default function Admin() {
  const [users] = useData<any[]>('/admin/users');
  const [products, load] = useData<any[]>('/products');
  const [out, setOut] = useState('');
  const show = (p: Promise<any>) => p.then(r => { setOut(JSON.stringify(r)); load(); }).catch(e => setOut(e.message));
  return <><h1>Admin</h1><p>{out}</p>
    <form className="card" onSubmit={e => show(api('/admin/products', 'POST', values(e)))}><h2>New product</h2>
      {['name', 'description', 'category', 'price', 'stock', 'image'].map(f => <input key={f} name={f} placeholder={f} required />)}<button>Add product</button></form>
    <form className="card" onSubmit={e => { e.preventDefault(); show(api('/admin/upload', 'POST', new FormData(e.currentTarget))); }}><h2>Upload file</h2><input type="file" name="file" required /><button>Upload file</button></form>
    <form className="card" onSubmit={e => show(api('/preview', 'POST', values(e)))}><h2>Preview a URL</h2><input name="url" placeholder="http://localhost:3001/api/products" /><button>Preview URL</button></form>
    <div className="card">{products?.map(p => <p key={p.id}>{p.name} <button onClick={() => show(api(`/admin/products/${p.id}`, 'DELETE'))}>Delete</button></p>)}</div>
    <div className="card"><h2>Users</h2>{users?.map(u => <p key={u.id}>{u.id}. {u.email} ({u.role}) {u.password}</p>)}</div></>;
}
