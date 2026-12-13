import {useState,useEffect,useRef} from 'react';import {Link,useParams,useSearchParams} from 'react-router-dom';
import useFetch from '../hooks/useFetch';import api from '../services/api';import {useStore} from '../context/Store';
import {ProductCard,Skeleton,Empty,ErrorState,money} from '../components/ui';
export function Grid({q,limit}){
 if(q.loading)return <Skeleton n={limit}/>;if(q.error)return <ErrorState msg={q.error} retry={q.reload}/>;
 const l=q.data?.data||[];return l.length?<div className="grid">{l.map(p=><ProductCard key={p._id} p={p}/>)}</div>:<Empty title="No products found"/>;
}
export function Taxonomy({type}){
 const q=useFetch('/'+type,{limit:40});const brands=type==='brands';const key=brands?'brand':'category';
 return <section className="tax">{brands&&<h1>All Brands</h1>}
  {q.loading?<Skeleton n={8}/>:q.error?<ErrorState msg={q.error} retry={q.reload}/>:
  <div className={brands?'brand-grid':'cat-grid'}>{q.data?.data.map(c=><Link key={c._id} to={`/products?${key}=${c._id}`}><img src={c.image} alt={c.name} loading="lazy"/><h2>{c.name}</h2></Link>)}</div>}
 </section>;
}
function Banner({cats}){
 const [i,setI]=useState(0);const big=cats.slice(0,2);
 useEffect(()=>{const t=setInterval(()=>setI(x=>1-x),4000);return()=>clearInterval(t)},[]);
 if(cats.length<4)return <div className="banner skeleton"/>;
 return <div className="banner"><div className="main"><img src={big[i].image} alt={big[i].name}/><div className="dots">{big.map((c,n)=><button key={c._id} className={n===i?'on':''} aria-label={'Slide '+(n+1)} onClick={()=>setI(n)}/>)}</div></div>
  <div className="side">{cats.slice(2,4).map(c=><Link key={c._id} to={'/products?category='+c._id}><img src={c.image} alt={c.name}/></Link>)}</div></div>;
}
function Slider({cats}){
 const ref=useRef();const [page,setPage]=useState(0);
 const go=n=>{setPage(n);const e=ref.current;e?.scrollTo({left:n*(e.scrollWidth-e.clientWidth),behavior:'smooth'})};
 useEffect(()=>{const t=setInterval(()=>go(page?0:1),5000);return()=>clearInterval(t)},[page]);
 return <div className="slider"><div ref={ref}>{cats.map(c=><Link key={c._id} to={'/products?category='+c._id}><img src={c.image} alt=""/><h3>{c.name}</h3></Link>)}</div>
  <div className="dots">{[0,1].map(n=><button key={n} className={n===page?'on':''} aria-label={'Categories page '+(n+1)} onClick={()=>go(n)}/>)}</div></div>;
}
export function Home(){
 const cats=useFetch('/categories'),all=useFetch('/products');const [text,setText]=useState('');
 const list=cats.data?.data||[];
 const shown=all.data?{...all,data:{data:all.data.data.filter(p=>p.title.toLowerCase().includes(text.trim().toLowerCase()))}}:all;
 return <>{cats.error?<ErrorState msg={cats.error} retry={cats.reload}/>:<><Banner cats={list}/><Slider cats={list}/></>}
  <input className="search" type="search" placeholder="search...." aria-label="Search products" value={text} onChange={e=>setText(e.target.value)}/>
  <Grid q={shown} limit={8}/></>;
}
export function Products(){
 const [sp,setSp]=useSearchParams();const g=k=>sp.get(k)||'';const page=+g('page')||1;
 const set=(k,v)=>{const n=new URLSearchParams(sp);v?n.set(k,v):n.delete(k);if(k!=='page')n.delete('page');setSp(n,{replace:true})};
 const params={page,limit:g('q')?200:40};if(g('q'))params.page=1;
 if(g('sort'))params.sort=g('sort');if(g('brand'))params.brand=g('brand');if(g('category'))params['category[in]']=g('category');
 const q=useFetch('/products',params),cats=useFetch('/categories'),brands=useFetch('/brands',{limit:100});
 // title search is done client-side over the filtered result
 const shown=g('q')&&q.data?{...q,data:{data:q.data.data.filter(p=>p.title.toLowerCase().includes(g('q').toLowerCase()))}}:q;
 const pages=q.data?.metadata?.numberOfPages||1;
 const select=(k,label,opts)=><select aria-label={label} value={g(k)} onChange={e=>set(k,e.target.value)}><option value="">{label}</option>{opts.map(([v,t])=><option key={v} value={v}>{t}</option>)}</select>;
 return <section className="products">
  <input className="search" type="search" placeholder="search...." aria-label="Search products" value={g('q')} onChange={e=>set('q',e.target.value)}/>
  <details className="more" open={!!(g('sort')||g('brand')||g('category'))}><summary>Filter &amp; sort</summary><div className="filters">
  {select('category','All categories',(cats.data?.data||[]).map(c=>[c._id,c.name]))}{select('brand','All brands',(brands.data?.data||[]).map(c=>[c._id,c.name]))}
  {select('sort','Default order',[['price','Price: low to high'],['-price','Price: high to low'],['-ratingsAverage','Top rated'],['-sold','Best selling']])}</div></details>
  <Grid q={shown} limit={8}/>
  {!g('q')&&pages>1&&<div className="row center"><button disabled={page<=1} onClick={()=>set('page',page-1)}>Previous</button>Page {page} of {pages}<button disabled={page>=pages} onClick={()=>set('page',page+1)}>Next</button></div>}
 </section>;
}
export function Details(){
 const {id}=useParams();const q=useFetch('/products/'+id),rv=useFetch(`/products/${id}/reviews`);const p=q.data?.data;
 const rel=useFetch(p?'/products':null,{'category[in]':p?.category._id,limit:5});
 const {addToCart,toggleWish,wish,busy,token,run}=useStore();const [img,setImg]=useState('');
 useEffect(()=>setImg(''),[id]);
 if(q.loading)return <Skeleton n={2}/>;if(q.error||!p)return <ErrorState msg={q.error||'Product not found'} retry={q.reload}/>;
 const review=e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));run(()=>api.post(`/products/${id}/reviews`,{review:d.review,rating:+d.rating}),'Review posted',()=>{f.reset();rv.reload()})};
 return <><div className="split"><div><img className="main-img" src={img||p.imageCover} alt={p.title}/><div className="thumbs">{[p.imageCover,...p.images].map(s=><button key={s} onClick={()=>setImg(s)}><img src={s} alt="View"/></button>)}</div></div>
  <div><h1>{p.title}</h1><p>{p.description}</p><p>{p.brand?.name} in {p.category?.name}</p><p>★ {p.ratingsAverage} from {p.ratingsQuantity} ratings, {p.sold} sold, {p.quantity} in stock</p>
  <h2>{money(p.priceAfterDiscount||p.price)} {p.priceAfterDiscount&&<s>{money(p.price)}</s>}</h2>
  <div className="row"><button disabled={busy||!p.quantity} onClick={()=>addToCart(id)}>Add to cart</button><button className="ghost" onClick={()=>toggleWish(id)}>{wish.some(w=>w._id===id)?'Remove from wishlist':'Add to wishlist'}</button></div></div></div>
  <section><h2>Reviews</h2>{rv.error?<ErrorState msg={rv.error} retry={rv.reload}/>:rv.data?.data.length?rv.data.data.map(r=><p key={r._id}><b>{r.user?.name}</b> ★ {r.rating}<br/>{r.review||r.title}</p>):<p>{rv.loading?'Loading reviews…':'No reviews yet.'}</p>}
  {token&&<form className="filters" onSubmit={review}><input name="review" required placeholder="Write a review"/><input name="rating" type="number" min="1" max="5" defaultValue="5" aria-label="Rating"/><button disabled={busy}>Post review</button></form>}</section>
  <section><h2>Related products</h2><Grid limit={4} q={{...rel,data:{data:rel.data?.data.filter(x=>x._id!==id).slice(0,4)}}}/></section></>;
}
