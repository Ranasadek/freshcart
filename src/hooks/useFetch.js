import {useEffect,useState} from 'react';import api from '../services/api';
export default function useFetch(url,params){
 const [s,set]=useState({loading:true});const [n,setN]=useState(0);const key=url+JSON.stringify(params)+n;
 useEffect(()=>{let on=true;if(!url){set({});return}set({loading:true,key});
  api.get(url,{params}).then(data=>on&&set({data,key})).catch(e=>on&&set({error:e.message,key}));return()=>{on=false}},[key]);
 return {...(s.key===key?s:{loading:!!url}),reload:()=>setN(n+1)};
}
