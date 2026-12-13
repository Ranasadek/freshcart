import {useState,useEffect} from 'react';import {Link,useNavigate} from 'react-router-dom';
import api from '../services/api';import useFetch from '../hooks/useFetch';import {useStore} from '../context/Store';
import {money,Empty,Field} from '../components/ui';
export function Cart(){
 const {cart,busy,setQty,removeItem,clearCart,confirm}=useStore();const items=cart.data.products;
 return <section className="cart">
  <div className="cart-row"><h1>Cart Shop</h1><Link className="checkout" to="/checkout">check out</Link></div>
  <div className="cart-row totals"><p>total price: <b>{cart.data.totalCartPrice}</b></p><p>total number of items: <b>{cart.numOfCartItems}</b></p></div>
  {items.map(({product:p,count,price})=><div className="item" key={p._id}>
   <img src={p.imageCover} alt={p.title}/>
   <div className="info"><Link to={'/products/'+p._id}>{p.title}</Link><strong>{price} EGP</strong>
    <button className="remove" disabled={busy} onClick={()=>confirm('Remove this product?',()=>removeItem(p._id))}>🗑 Remove</button></div>
   <div className="qty"><button aria-label="Increase" disabled={busy} onClick={()=>setQty(p._id,count+1)}>+</button><span>{count}</span><button aria-label="Decrease" disabled={busy||count<=1} onClick={()=>setQty(p._id,count-1)}>-</button></div>
  </div>)}
  <button className="clear" disabled={busy||!items.length} onClick={()=>confirm('Clear the whole cart?',clearCart)}>Clear Your Cart</button>
 </section>;
}
export function Wishlist(){
 const {wish,busy,addToCart,toggleWish,confirm}=useStore();
 return <section className="cart">
  <h1>My wish List</h1>
  {wish.map(p=><div className="item" key={p._id}>
   <img src={p.imageCover} alt={p.title}/>
   <div className="info"><Link to={'/products/'+p._id}>{p.title}</Link><strong className="price">{p.priceAfterDiscount||p.price} EGP</strong>
    <button className="remove" disabled={busy} onClick={()=>confirm('Remove this product from your wish list?',()=>toggleWish(p._id))}>🗑 Remove</button></div>
   <button className="outline" disabled={busy||p.quantity===0} onClick={()=>addToCart(p._id)}>{p.quantity===0?'Out of stock':'add To Cart'}</button>
  </div>)}
 </section>;
}
export function Checkout(){
 const {cart,run,busy,loadCart}=useStore(),nav=useNavigate();const saved=useFetch('/addresses');const [a,setA]=useState({details:'',phone:'',city:''}),[method,setMethod]=useState('card'),[done,setDone]=useState(null);
 const id=cart.cartId||cart.data._id;
 if(done)return <div className="state"><h2>Order placed</h2><p>Order {done.id||done._id}, total {money(done.totalOrderPrice)}. Pay on delivery.</p><Link className="btn" to="/allorders">View my orders</Link></div>;
 if(!cart.data.products.length)return <Empty title="Add products before checking out"/>;
 const change=e=>setA({...a,[e.target.name]:e.target.value});
 const submit=e=>{e.preventDefault();const body={shippingAddress:a};run(async()=>{
  if(method==='cash'){const r=await api.post('/orders/'+id,body);setDone(r.data);await loadCart()}
  else{const r=await api.post('/orders/checkout-session/'+id,body,{params:{url:location.origin+location.pathname+'#'}});location.assign(r.session.url)}})};
 return <form className="page-form pay" onSubmit={submit}>
  {saved.data?.data.length>0&&<select aria-label="Saved address" onChange={e=>{const s=saved.data.data.find(x=>x._id===e.target.value);s&&setA({details:s.details,phone:s.phone,city:s.city})}}><option>Use a saved address</option>{saved.data.data.map(s=><option key={s._id} value={s._id}>{s.name}, {s.city}</option>)}</select>}
  <Field label="Details" name="details" value={a.details} onChange={change}/><Field label="phone" name="phone" type="tel" pattern="01[0125][0-9]{8}" value={a.phone} onChange={change}/><Field label="city" name="city" value={a.city} onChange={change}/>
  <select aria-label="Payment method" value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">Cash on delivery</option><option value="card">Pay online by card</option></select>
  <h3>Total: {money(cart.data.totalCartPrice)}</h3><button className="paynow" disabled={busy}>{method==='cash'?'Place order':'Pay now'}</button></form>;
}
