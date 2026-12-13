import {useState} from 'react';import {Link,useNavigate,useLocation} from 'react-router-dom';
import api from '../services/api';import {useStore} from '../context/Store';import {Field} from '../components/ui';
function Form({title,button,onSubmit,children,footer,page}){
 const [err,setErr]=useState(''),[busy,setBusy]=useState(false);
 const submit=async e=>{e.preventDefault();setErr('');setBusy(true);try{await onSubmit(Object.fromEntries(new FormData(e.target)))}catch(x){setErr(x.message)}setBusy(false)};
 return <form className={page?'page-form':'box auth'} onSubmit={submit}><h2>{title}</h2>{children}{err&&<p className="warn" role="alert">{err}</p>}<div className="form-end">{footer||<span/>}<button disabled={busy}>{busy?'Please wait…':button}</button></div></form>;
}
const Email=()=><Field label="Email :" name="email" type="email"/>;
const Pass=({label='Password :',name='password'})=><Field label={label} name={name} type="password" minLength="6"/>;
const phone={label:'Egyptian mobile number',name:'phone',type:'tel',pattern:'01[0125][0-9]{8}'};
export function Login(){
 const {saveAuth}=useStore(),nav=useNavigate(),{state}=useLocation();
 return <Form page title="login now" button="login now" onSubmit={async d=>{const r=await api.post('/auth/signin',d);saveAuth(r.token,r.user);nav(state?.from||'/',{replace:true})}} footer={<Link className="forgot" to="/forgot">forget your password ?</Link>}><Email/><Field label="Password :" name="password" type="password"/></Form>;
}
export function Register(){
 const nav=useNavigate(),{toast}=useStore();
 return <Form page title="register now" button="Register now" onSubmit={async d=>{if(d.password!==d.rePassword)throw new Error('Passwords do not match');await api.post('/auth/signup',d);toast('Account created. Sign in.');nav('/login')}}>
  <Field label="Name :" name="name" minLength="3"/><Email/><Pass/><Pass label="Re-password :" name="rePassword"/><Field {...phone} label="Phone :"/></Form>;
}
export function Forgot(){
 const [step,setStep]=useState(0),[email,setEmail]=useState('');const nav=useNavigate(),{toast}=useStore();
 const go=async d=>{
  if(step===0){await api.post('/auth/forgotPasswords',d);setEmail(d.email);setStep(1)}
  else if(step===1){await api.post('/auth/verifyResetCode',d);setStep(2)}
  else{await api.put('/auth/resetPassword',{email,newPassword:d.newPassword});toast('Password reset. Sign in.');nav('/login')}};
 return <Form page key={step} title={['Forgot password','Enter reset code','Reset password'][step]} button={['Send code','Verify code','Reset password'][step]} onSubmit={go}>
  {step===0?<Email/>:step===1?<Field label={'Code sent to '+email} name="resetCode" inputMode="numeric"/>:<Pass label="New password" name="newPassword"/>}</Form>;
}
export function Profile(){
 const {user,saveAuth,toast}=useStore();
 return <div className="split"><Form title="Profile" button="Save profile" onSubmit={async d=>{const r=await api.put('/users/updateMe',d);saveAuth(null,r.user);toast('Profile saved')}}>
   <Field label="Name" name="name" defaultValue={user?.name}/><Field label="Email" name="email" type="email" defaultValue={user?.email}/><Field {...phone} defaultValue={user?.phone}/></Form>
  <Form title="Change password" button="Change password" onSubmit={async d=>{const r=await api.put('/users/changeMyPassword',d);saveAuth(r.token);toast('Password changed')}}>
   <Field label="Current password" name="currentPassword" type="password"/><Pass label="New password"/><Pass label="Confirm new password" name="rePassword"/></Form></div>;
}
