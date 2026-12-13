import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'https://ecommerce.routemisr.com/api/v1',timeout:20000});
api.interceptors.request.use(c=>{const t=localStorage.getItem('token');if(t)c.headers.token=t;return c});
api.interceptors.response.use(r=>{if(typeof r.data==='string'&&r.data.trim().startsWith('<'))throw new Error('The API returned an unexpected response. Check VITE_API_URL.');return r.data},e=>{
 if(e.response?.status===401&&e.config.headers.token&&!e.config.url.startsWith('/auth/signin'))window.dispatchEvent(new Event('expired'));
 const d=e.response?.data;const err=new Error(d?.errors?.msg||d?.message||'Network error. Check your connection and try again.');
 err.status=e.response?.status;return Promise.reject(err)});
export default api;
