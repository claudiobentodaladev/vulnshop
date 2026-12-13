import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, useData, values } from './api';
import Admin from './Admin';
import './style.css';

type User = { id: number; name: string; role: string };
const cart = (): any[] => JSON.parse(localStorage.getItem('cart') ?? '[]');

function Shop() {
  const [params, setParams] = useSearchParams();
  const s = params.get('search') ?? '';
  const [list] = useData<any[]>(`/products?search=${encodeURIComponent(s)}`);
  return <>
    <form onSubmit={e => setParams(values(e))}><input name="search" placeholder="Search products" /><button>Search</button></form>
    {/* VULN: DOM XSS through ?search= */}
    {s && <p dangerouslySetInnerHTML={{ __html: `Results for ${s}` }} />}
    <div className="grid">{list?.map(p => <div className="card" key={p.id}><img src={`/uploads/${p.image}`} alt="" />
      <Link to={`/products/${p.id}`}>{p.name}</Link><div>${p.price}</div></div>)}</div>
  </>;
}
function Product() {
  const { id } = useParams();
  const [d, load] = useData(`/products/${id}`);
  if (!d?.product) return null;
  const p = d.product;
  return <div className="card"><h1>{p.name}</h1><p>{p.description}</p><p>${p.price}</p>
    <button onClick={() => { localStorage.setItem('cart', JSON.stringify([...cart(), { id: p.id, name: p.name, price: p.price, quantity: 1 }])); alert('Added to cart'); }}>Add to cart</button>
    <h2>Reviews</h2>
    {/* VULN: stored XSS */}
    {d.comments.map((c: any) => <div key={c.id}><b>{c.name}</b><div dangerouslySetInnerHTML={{ __html: c.body }} /></div>)}
    <form onSubmit={e => { api(`/products/${id}/comments`, 'POST', values(e)).then(load).catch(x => alert(x.message)); }}>
      <textarea name="body" required /><button>Post review</button></form></div>;
}
function Cart() {
  const [items, setItems] = useState(cart);
  const nav = useNavigate();
  return <div className="card"><h1>Cart</h1>{items.map((i, n) => <p key={n}>{i.name} x {i.quantity}: ${i.price}</p>)}
    <button disabled={!items.length} onClick={() => api('/orders', 'POST', { items }).then(o => { localStorage.removeItem('cart'); setItems([]); nav(`/orders/${o.id}`); }).catch(x => alert(x.message))}>Place order</button></div>;
}
function Orders() {
  const [list] = useData<any[]>('/orders');
  return <><h1>My orders</h1>{list?.map(o => <div className="card" key={o.id}><Link to={`/orders/${o.id}`}>Order #{o.id}</Link> ${o.total} ({o.status})</div>)}</>;
}
function Order() {
  const [d] = useData(`/orders/${useParams().id}`);
  if (!d?.order) return null;
  return <div className="card"><h1>Order #{d.order.id}</h1><p>Total ${d.order.total}</p>{d.items.map((i: any) => <p key={i.id}>{i.name} x {i.quantity}</p>)}</div>;
}
function Profile({ id }: { id: number }) {
  const [u] = useData(`/users/${id}`);
  if (!u) return null;
  return <form className="card" onSubmit={e => { api(`/users/${id}`, 'PUT', values(e)).then(() => alert('Saved')).catch(x => alert(x.message)); }}>
    <h1>Profile</h1>{['name', 'phone', 'address'].map(f => <input key={f} name={f} placeholder={f} defaultValue={u[f] ?? ''} />)}<button>Save profile</button></form>;
}
function Login({ done }: { done: (u: User) => void }) {
  const [register, setRegister] = useState(false);
  const nav = useNavigate();
  return <form className="card" onSubmit={e => { api<User>(register ? '/register' : '/login', 'POST', values(e)).then(u => { done(u); nav('/'); }).catch(x => alert(x.message)); }}>
    <h1>{register ? 'Create account' : 'Sign in'}</h1>
    {register && <input name="name" placeholder="Name" required />}<input name="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
    <button>{register ? 'Create account' : 'Sign in'}</button> <a href="#" onClick={e => { e.preventDefault(); setRegister(!register); }}>{register ? 'I have an account' : 'Create account'}</a></form>;
}
function App() {
  const [user, setUser] = useState<User>();
  useEffect(() => { api<User>('/me').then(setUser).catch(() => {}); }, []);
  return <BrowserRouter><nav><b>VulnShop</b><Link to="/">Shop</Link><Link to="/cart">Cart</Link>
    {user ? <><Link to="/orders">Orders</Link><Link to="/profile">Profile</Link>{user.role === 'admin' && <Link to="/admin">Admin</Link>}
      <a href="#" onClick={() => api('/logout', 'POST').then(() => location.assign('/'))}>Sign out</a></> : <Link to="/login">Sign in</Link>}</nav>
    <main><Routes><Route path="/" element={<Shop />} /><Route path="/products/:id" element={<Product />} /><Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login done={setUser} />} /><Route path="/orders" element={<Orders />} /><Route path="/orders/:id" element={<Order />} />
      <Route path="/profile" element={user ? <Profile id={user.id} /> : <p>Sign in first.</p>} />
      {/* VULN: client-side only admin guard */}
      <Route path="/admin" element={<Admin />} /></Routes>
      <p><a href="/api/files?name=shipping.txt">Shipping policy</a></p></main></BrowserRouter>;
}
createRoot(document.getElementById('root')!).render(<App />);
