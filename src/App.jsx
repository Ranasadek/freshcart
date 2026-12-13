import {Routes,Route,Navigate,Outlet,useLocation} from 'react-router-dom';
import Layout from './components/Layout';import {useStore} from './context/Store';import {Empty} from './components/ui';
import {Home,Products,Details,Taxonomy} from './pages/Shop';import {Login,Register,Forgot} from './pages/Auth';
import {Cart,Wishlist,Checkout} from './pages/Cart';import Account,{Orders} from './pages/Account';
function Guard({guest}){const {token}=useStore(),{pathname}=useLocation();
 if(guest)return token?<Navigate to="/" replace/>:<Outlet/>;
 return token?<Outlet/>:<Navigate to="/login" state={{from:pathname}} replace/>}
export default function App(){
 return <Routes><Route element={<Layout/>}>
  <Route index element={<Home/>}/><Route path="products" element={<Products/>}/><Route path="products/:id" element={<Details/>}/>
  <Route path="categories" element={<Taxonomy key="c" type="categories"/>}/><Route path="brands" element={<Taxonomy key="b" type="brands"/>}/>
  <Route element={<Guard guest/>}><Route path="login" element={<Login/>}/><Route path="register" element={<Register/>}/><Route path="forgot" element={<Forgot/>}/></Route>
  <Route element={<Guard/>}><Route path="cart" element={<Cart/>}/><Route path="wishlist" element={<Wishlist/>}/><Route path="checkout" element={<Checkout/>}/><Route path="account" element={<Account/>}/><Route path="allorders" element={<Orders/>}/></Route>
  <Route path="*" element={<Empty title="Page not found" to="/" action="Go home"/>}/>
 </Route></Routes>;
}
