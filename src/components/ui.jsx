import {Link} from 'react-router-dom';import {useStore} from '../context/Store';
export const money=n=>Number(n||0).toLocaleString('en-EG')+' EGP';
export const Skeleton=({n=8})=><div className="grid">{Array.from({length:n},(_,i)=><div key={i} className="skeleton"/>)}</div>;
export const Empty=({title,to='/products',action='Browse products'})=><div className="state"><h3>{title}</h3><Link className="btn" to={to}>{action}</Link></div>;
export const ErrorState=({msg,retry})=><div className="state" role="alert"><h3>{msg}</h3><button onClick={retry}>Try again</button></div>;
export function ProductCard({p}){
 const {addToCart,toggleWish,wish,busy}=useStore();const on=wish.some(w=>w._id===p._id);
 return <article className="card">
  <Link to={'/products/'+p._id}><img src={p.imageCover} alt={p.title} loading="lazy"/><small>{p.category?.name}</small><h3>{p.title.split(' ').slice(0,2).join(' ')}</h3>
   <div className="meta"><span>{p.priceAfterDiscount?<><s>{p.price}</s> {p.priceAfterDiscount}</>:p.price} EGP</span><span><i>★</i>{p.ratingsAverage}</span></div></Link>
  <div className="actions"><button className="add" disabled={busy||p.quantity===0} onClick={()=>addToCart(p._id)}>{p.quantity===0?'Out of stock':'+ Add'}</button>
   <button className={'heart'+(on?' on':'')} aria-label="Toggle wishlist" aria-pressed={on} onClick={()=>toggleWish(p._id)}>♥</button></div>
 </article>;
}
export const Field=({label,...p})=><label>{label}<input name={p.name} required {...p}/></label>;
