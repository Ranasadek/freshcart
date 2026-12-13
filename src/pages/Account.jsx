import {useState,useEffect} from 'react';
import api from '../services/api';import useFetch from '../hooks/useFetch';import {useStore} from '../context/Store';
import {money,Empty,ErrorState,Skeleton,Field} from '../components/ui';
import {Profile} from './Auth';import {Link} from 'react-router-dom';
export function Orders(){
 const [uid,setUid]=useState(),[err,setErr]=useState(''),{loadCart}=useStore();
 const load=()=>{setErr('');api.get('/auth/verifyToken').then(r=>setUid(r.decoded.id)).catch(e=>setErr(e.message))};
 useEffect(()=>{load();loadCart()},[]);
 const q=useFetch(uid?'/orders/user/'+uid:null);
 if(err||q.error)return <ErrorState msg={err||q.error} retry={uid?q.reload:load}/>;
 if(!uid||q.loading)return <Skeleton n={3}/>;
 if(!q.data?.length)return <Empty title="No orders yet"/>;
 return <section><h2>My orders</h2>{[...q.data].reverse().map(o=><details className="box" key={o._id}><summary>Order {o.id}, {new Date(o.createdAt).toLocaleDateString()}, {money(o.totalOrderPrice)}</summary>
  <p>{o.paymentMethodType==='card'?'Card':'Cash'}: {o.isPaid?'paid':'not paid'}. {o.isDelivered?'Delivered':'Not delivered yet'}.</p><p>Ship to: {o.shippingAddress?.details}, {o.shippingAddress?.city}, {o.shippingAddress?.phone}</p>
  {o.cartItems.map(i=><div className="line" key={i._id}><img src={i.product.imageCover} alt=""/><Link to={'/products/'+i.product._id}>{i.product.title}</Link><span>{i.count} × {money(i.price)}</span></div>)}</details>)}</section>;
}
function Addresses(){
 const q=useFetch('/addresses'),{run,confirm,busy}=useStore();
 const add=e=>{e.preventDefault();const f=e.target;run(()=>api.post('/addresses',Object.fromEntries(new FormData(f))),'Address saved',()=>{f.reset();q.reload()})};
 return <section><h2>Saved addresses</h2>{q.error?<ErrorState msg={q.error} retry={q.reload}/>:q.loading?<p>Loading…</p>:q.data?.data.length?q.data.data.map(a=><div className="line" key={a._id}><span><b>{a.name}</b><br/>{a.details}, {a.city}, {a.phone}</span><button className="ghost" onClick={()=>confirm('Delete this address?',()=>run(()=>api.delete('/addresses/'+a._id),'Address deleted',q.reload))}>Delete</button></div>):<p>No saved addresses. Add one below.</p>}
  <form className="box auth" onSubmit={add}><Field label="Label" name="name"/><Field label="Address" name="details"/><Field label="City" name="city"/><Field label="Phone" name="phone" type="tel"/><button disabled={busy}>Save address</button></form></section>;
}
export default function Account(){
 return <><p className="row"><Link className="btn" to="/allorders">My orders</Link><Link className="btn" to="/wishlist">Wishlist</Link></p><Profile/><Addresses/></>;
}
