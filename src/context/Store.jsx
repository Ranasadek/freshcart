import {createContext,useContext,useEffect,useState,useCallback} from 'react';import api from '../services/api';
const Ctx=createContext();export const useStore=()=>useContext(Ctx);
const empty={numOfCartItems:0,data:{products:[],totalCartPrice:0}};
export function StoreProvider({children}){
 const [token,setToken]=useState(()=>localStorage.getItem('token'));
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('user'))}catch{return null}});
 const [cart,setCart]=useState(empty),[wish,setWish]=useState([]),[toasts,setToasts]=useState([]),[ask,setAsk]=useState(null),[busy,setBusy]=useState(false),[syncError,setSyncError]=useState('');
 const toast=(text,bad)=>{const id=Math.random();setToasts(t=>[...t,{id,text,bad}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3500)};
 const logout=useCallback(()=>{localStorage.removeItem('token');localStorage.removeItem('user');setToken(null);setUser(null);setCart(empty);setWish([])},[]);
 const saveAuth=(t,u)=>{if(t){localStorage.setItem('token',t);setToken(t)}if(u){const s={name:u.name,email:u.email,phone:u.phone};localStorage.setItem('user',JSON.stringify(s));setUser(s)}};
 const loadCart=async()=>{try{setCart(await api.get('/cart'));setSyncError('')}catch(e){if(e.status===404){setCart(empty);setSyncError('')}else setSyncError(e.message)}};
 const loadWish=async()=>{try{setWish((await api.get('/wishlist')).data)}catch(e){setSyncError(e.message)}};
 useEffect(()=>{window.addEventListener('expired',logout);return()=>window.removeEventListener('expired',logout)},[logout]);
 useEffect(()=>{if(token){loadCart();loadWish()}},[token]);
 // runs a request, then re-reads server state so the UI never assumes success
 const run=async(fn,msg,after)=>{setBusy(true);try{await fn();await after?.();msg&&toast(msg);return true}catch(e){toast(e.message,true);return false}finally{setBusy(false)}};
 const need=()=>token?true:(toast('Sign in first',true),location.hash='#/login',false);
 const addToCart=id=>need()&&run(()=>api.post('/cart',{productId:id}),'It has been successfully added.',loadCart);
 const setQty=(id,count)=>run(()=>api.put('/cart/'+id,{count}),null,loadCart);
 const removeItem=id=>run(()=>api.delete('/cart/'+id),'Removed from cart',loadCart);
 const clearCart=()=>run(()=>api.delete('/cart'),'Cart cleared',loadCart);
 const toggleWish=id=>{if(!need())return;const has=wish.some(p=>p._id===id);run(()=>has?api.delete('/wishlist/'+id):api.post('/wishlist',{productId:id}),has?'Removed from wishlist':'It has been successfully added. ❤️',loadWish)};
 return <Ctx.Provider value={{token,user,saveAuth,logout,cart,wish,busy,syncError,toast,run,confirm:(text,yes)=>setAsk({text,yes}),addToCart,setQty,removeItem,clearCart,toggleWish,loadCart}}>
  {children}
  <div className="toasts" role="status">{toasts.map(t=><div key={t.id} className={t.bad?'bad':''}>{t.bad?'✕':'✔'} {t.text}</div>)}</div>
  {ask&&<div className="overlay"><div className="box" role="dialog" aria-modal="true"><p>{ask.text}</p><div className="row"><button className="ghost" autoFocus onClick={()=>setAsk(null)}>Cancel</button><button onClick={()=>{ask.yes();setAsk(null)}}>Confirm</button></div></div></div>}
 </Ctx.Provider>;
}
