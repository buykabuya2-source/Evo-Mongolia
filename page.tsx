 "use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Product = {id:string;name:string;category:string;price:number;stock:number;image_url:string|null;description:string|null;active:boolean};
type Order = {id:string;customer_name:string;phone:string;address:string;total:number;status:string;created_at:string};
const blank = {name:"",category:"Ор",price:0,stock:0,image_url:"",description:"",active:true};

export default function Admin() {
  const [session,setSession] = useState<any>(null);
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [products,setProducts] = useState<Product[]>([]); const [orders,setOrders] = useState<Order[]>([]);
  const [form,setForm] = useState<any>(blank); const [editing,setEditing] = useState<string|null>(null);
  const [tab,setTab] = useState("products"); const [message,setMessage] = useState("");
  async function load() {
    if (!supabase) return;
    const [{data:p},{data:o}] = await Promise.all([supabase.from("products").select("*").order("created_at",{ascending:false}),supabase.from("orders").select("*").order("created_at",{ascending:false})]);
    setProducts((p||[]) as Product[]); setOrders((o||[]) as Order[]);
  }
  useEffect(()=>{ if(!supabase)return; supabase.auth.getSession().then(({data})=>setSession(data.session)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s)); return ()=>subscription.unsubscribe(); },[]);
  useEffect(()=>{if(session)load();},[session]);
  async function login(){if(!supabase)return;const {error}=await supabase.auth.signInWithPassword({email,password});setMessage(error?.message||"Нэвтэрлээ.");}
  async function saveProduct(){
    if(!supabase)return;
    const payload={...form,price:Number(form.price),stock:Number(form.stock)};
    const result=editing?await supabase.from("products").update(payload).eq("id",editing):await supabase.from("products").insert(payload);
    if(result.error){setMessage(result.error.message);return;}
    setForm(blank);setEditing(null);setMessage("Бараа хадгалагдлаа.");load();
  }
  async function removeProduct(id:string){if(!supabase||!confirm("Энэ барааг устгах уу?"))return;const {error}=await supabase.from("products").delete().eq("id",id);setMessage(error?.message||"Бараа устгагдлаа.");load();}
  async function status(id:string,status:string){if(!supabase)return;const {error}=await supabase.from("orders").update({status}).eq("id",id);setMessage(error?.message||"Захиалгын төлөв шинэчлэгдлээ.");load();}
  if(!supabase)return <main className="adminPage"><h1>Админ тохиргоо</h1><p>Supabase холболтын мэдээллийг .env.local файлд оруулна уу.</p><Link href="/">Дэлгүүр рүү буцах</Link></main>;
  if(!session)return <main className="adminPage"><Link href="/" className="brand">EVO <span>FURNITURE</span></Link><div className="loginBox"><p className="eyebrow">ADMIN ACCESS</p><h1>Админ нэвтрэх</h1><input placeholder="Имэйл" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" placeholder="Нууц үг" value={password} onChange={e=>setPassword(e.target.value)}/><button className="submit" onClick={login}>Нэвтрэх</button><p>{message}</p></div></main>;
  return <main className="adminPage"><header className="adminHeader"><Link href="/" className="brand">EVO <span>ADMIN</span></Link><button onClick={()=>supabase.auth.signOut()}>Гарах</button></header><h1>Удирдлагын самбар</h1><div className="adminTabs"><button className={tab==="products"?"active":""} onClick={()=>setTab("products")}>Бараа ({products.length})</button><button className={tab==="orders"?"active":""} onClick={()=>setTab("orders")}>Захиалга ({orders.length})</button></div>{message&&<p className="notice">{message}</p>}
  {tab==="products"? <div className="adminGrid"><section className="adminPanel"><h2>{editing?"Бараа засах":"Шинэ бараа нэмэх"}</h2><input placeholder="Барааны нэр" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Ор","Шкаф","Буйдан","Ширээ","Сандал"].map(x=><option key={x}>{x}</option>)}</select><input type="number" placeholder="Үнэ (₮)" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/><input type="number" placeholder="Үлдэгдэл" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/><input placeholder="Зургийн URL" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/><textarea placeholder="Тайлбар" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><button className="submit" onClick={saveProduct}>Хадгалах</button>{editing&&<button onClick={()=>{setEditing(null);setForm(blank)}}>Болих</button>}</section><section className="adminPanel"><h2>Барааны жагсаалт</h2>{products.map(p=><div className="adminItem" key={p.id}><div><b>{p.name}</b><small>{p.category} · {p.price.toLocaleString()} ₮ · Үлдэгдэл {p.stock}</small></div><div><button onClick={()=>{setEditing(p.id);setForm(p)}}>Засах</button><button onClick={()=>removeProduct(p.id)}>Устгах</button></div></div>)}</section></div>:<section className="adminPanel">{orders.map(o=><div className="orderItem" key={o.id}><div><b>#{o.id.slice(0,8)} · {o.customer_name}</b><p>{o.phone} · {o.address}</p><small>{new Date(o.created_at).toLocaleString("mn-MN")} · {Number(o.total).toLocaleString()} ₮</small></div><select value={o.status} onChange={e=>status(o.id,e.target.value)}>{["Шинэ","Баталгаажсан","Хүргэлтэнд гарсан","Дууссан","Цуцалсан"].map(s=><option key={s}>{s}</option>)}</select></div>)}</section>}</main>;
}
