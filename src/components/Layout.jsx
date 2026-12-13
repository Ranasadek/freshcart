import {useState,useEffect} from 'react';import {Link,NavLink,Outlet,useLocation} from 'react-router-dom';import {useStore} from '../context/Store';
export default function Layout(){
 const {token,cart,logout,confirm,syncError}=useStore();const [open,setOpen]=useState(false);const {pathname}=useLocation();
 useEffect(()=>{setOpen(false);window.scrollTo(0,0)},[pathname]);
 const cartIcon=<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d="M2 3h3l.8 3H22l-2.5 9H8.2l.4 2H19v2H7L3.6 5H2zM9 20a1.6 1.6 0 1 0 .1 0zM18 20a1.6 1.6 0 1 0 .1 0z"/></svg>;
 return <><header><div className="bar"><Link className="logo" to="/">{cartIcon}fresh cart</Link>
  <button className="burger" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(!open)}>☰</button>
  <nav className={open?'open':''}><span className="grow"/>{token?<><NavLink to="/">Home</NavLink><NavLink to="/cart">cart</NavLink><NavLink to="/wishlist">wish list</NavLink><NavLink to="/products">Products</NavLink><NavLink to="/categories">categories</NavLink><NavLink to="/brands">brands</NavLink><span className="grow"/>
   <Link className="bag" to="/cart" aria-label="Cart">{cartIcon}<b>{cart.numOfCartItems}</b></Link><NavLink to="/account">account</NavLink><button className="link" onClick={()=>confirm('Sign out of your account?',logout)}>log out</button></>:<><NavLink to="/register">register</NavLink><NavLink to="/login">log in</NavLink></>}
  </nav></div></header>
  {syncError&&<p className="warn">Could not sync your cart or wishlist: {syncError}</p>}
  <main><Outlet/></main>
  </>;
}
