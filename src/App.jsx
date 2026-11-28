import { useEffect, useMemo, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, ChefHat, Clock3,   Camera, Leaf, MapPin, Menu as MenuIcon, Minus, Plus, ShoppingBag, Star, Truck, X } from 'lucide-react'
import api from './api'
import { fallbackDishes, categories } from './data'

const money = n => `₹${Number(n).toFixed(0)}`
function App(){
 const [dishes,setDishes]=useState(fallbackDishes),[cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('savora_cart')||'[]')}catch{return []}}),[mobile,setMobile]=useState(false),[category,setCategory]=useState('All'),[search,setSearch]=useState(''),[toast,setToast]=useState(''),[settings,setSettings]=useState(null),[features,setFeatures]=useState([]),[menuCategories,setMenuCategories]=useState(categories)
 const navigate=useNavigate()
 useEffect(()=>{api.get('/products/').then(r=>setDishes(r.data.results||r.data)).catch(()=>{});api.get('/site-settings/').then(r=>setSettings(r.data)).catch(()=>{});api.get('/experience-features/').then(r=>setFeatures(r.data.results||r.data)).catch(()=>{});api.get('/categories/').then(r=>setMenuCategories(['All',...(r.data.results||r.data).map(c=>c.name)])).catch(()=>{})},[])
 useEffect(()=>{localStorage.setItem('savora_cart',JSON.stringify(cart))},[cart])
 const add = d => {setCart(old=>{const found=old.find(x=>x.id===d.id);return found?old.map(x=>x.id===d.id?{...x,qty:x.qty+1}:x):[...old,{...d,qty:1}]});setToast(`${d.name} added to your bag`);setTimeout(()=>setToast(''),2200)}
 const change=(id,delta)=>setCart(old=>old.map(x=>x.id===id?{...x,qty:x.qty+delta}:x).filter(x=>x.qty>0))
 const count=cart.reduce((s,x)=>s+x.qty,0),total=cart.reduce((s,x)=>s+Number(x.price)*x.qty,0)
 const filtered=useMemo(()=>dishes.filter(d=>(category==='All'||d.category_name===category)&&(d.name.toLowerCase().includes(search.toLowerCase()))),[dishes,category,search])
 const shared={dishes,cart,add,change,count,total,category,setCategory,search,setSearch,filtered,settings,features,categories:menuCategories}
 return <div className="min-h-screen bg-cream text-ink">
  <header className="sticky top-0 z-40 border-b border-white/10 bg-forest/95 text-white backdrop-blur-xl">
   <div className="container-shell flex h-[76px] items-center justify-between">
    <Link to="/" className="font-display text-3xl tracking-wide">sav<span className="text-gold">o</span>ra<span className="ml-2 align-top text-[9px] uppercase tracking-[.32em] text-white/55">Kitchen & Bar</span></Link>
    <nav className="hidden items-center gap-8 text-[11px] font-semibold uppercase tracking-[.18em] text-white/75 md:flex"><a href="/#story">Our story</a><a href="/#menu">Menu</a><a href="/#experience">Experience</a><Link to="/reservations">Reservations</Link><Link to="/reviews">Reviews</Link><a href="/#visit">Visit us</a></nav>
    <div className="flex items-center gap-3"><button onClick={()=>navigate('/menu')} className="hidden rounded-full border border-gold/60 px-5 py-3 text-[10px] font-bold uppercase tracking-[.18em] text-gold transition hover:bg-gold hover:text-forest sm:block">Order online <ArrowUpRight className="ml-2 inline" size={14}/></button><button onClick={()=>navigate('/cart')} className="relative rounded-full bg-gold p-3 text-forest"><ShoppingBag size={18}/>{count>0&&<span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] font-bold">{count}</span>}</button><button className="md:hidden" onClick={()=>setMobile(!mobile)}>{mobile?<X/>:<MenuIcon/>}</button></div>
   </div>
   {mobile&&<div className="border-t border-white/10 px-6 py-5 md:hidden"><a className="block py-2" href="/#story">Our story</a><a className="block py-2" href="/#menu">Menu</a><Link className="block py-2" to="/reservations" onClick={()=>setMobile(false)}>Reserve a table</Link><Link className="block py-2" to="/reviews" onClick={()=>setMobile(false)}>Guest reviews</Link><a className="block py-2" href="/#visit">Visit us</a></div>}
  </header>
  <Routes><Route path="/" element={<Home {...shared}/>}/><Route path="/menu" element={<MenuPage {...shared}/>}/><Route path="/cart" element={<CartPage {...shared}/>}/><Route path="/checkout" element={<Checkout cart={cart} total={total}/>}/><Route path="/reservations" element={<ReservationPage/>}/><Route path="/reviews" element={<ReviewsPage/>}/><Route path="/order-success/:id" element={<Success/>}/><Route path="*" element={<Home {...shared}/>}/></Routes>
   
<footer className="bg-forest px-6 py-14 text-white">
  <div className="container-shell grid gap-10 md:grid-cols-3">
    <div>
      <div className="font-display text-4xl">
        sav<span className="text-gold">o</span>ra
      </div>
      <p className="mt-4 max-w-xs text-sm leading-7 text-white/55">
        {settings?.description ||
          "Thoughtful ingredients. Honest cooking. A table worth coming back to."}
      </p>
    </div>

    <div>
      <p className="eyebrow text-gold">Find us</p>
      <p className="mt-4 text-sm leading-7 text-white/65">
        {settings?.address || "Restaurant address"}
        <br />
        {settings?.phone || "Phone number"}
        <br />
        {settings?.email || "Email address"}
      </p>
    </div>

    <div>
      <p className="eyebrow text-gold">Hours</p>
      <p className="mt-4 text-sm leading-7 text-white/65">
        {settings?.opening_hours || "Opening hours"}
      </p>

      <div className="mt-4 flex gap-3 text-gold">
        <Camera />
        <MapPin />
      </div>
    </div>
  </div>

  <div className="container-shell mt-12 border-t border-white/10 pt-6 text-xs text-white/35">
    © 2026 Savora Kitchen & Bar. Crafted with care.
  </div>
</footer>

  <AnimatePresence>{toast&&<motion.div initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}} className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-forest px-6 py-3 text-sm text-white shadow-2xl"><Check className="mr-2 inline text-gold" size={16}/>{toast}</motion.div>}</AnimatePresence>
 </div>
}
function Home(p){
 return <><section className="hero relative flex min-h-[690px] items-center overflow-hidden text-white"><div className="absolute inset-0 bg-gradient-to-r from-[#081710]/95 via-[#081710]/70 to-[#081710]/10"/><div className="container-shell relative z-10 grid gap-12 py-24 md:grid-cols-[1.05fr_.95fr] md:items-center"><motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.8}}><p className="eyebrow mb-7 text-gold">A little extraordinary, every day</p><h1 className="max-w-2xl font-display text-6xl leading-[.98] sm:text-7xl lg:text-[88px]">Good food.<br/><em className="font-normal text-gold">Great moments.</em></h1><p className="mt-8 max-w-md text-sm leading-7 text-white/70">{p.settings?.tagline || "Season-led plates, warm hospitality and flavours that make you slow down and stay a little longer."}</p><div className="mt-10 flex flex-wrap gap-4"><Link to="/menu" className="rounded-full bg-gold px-8 py-4 text-[10px] font-bold uppercase tracking-[.2em] text-forest transition hover:bg-white">Explore the menu <ArrowRight className="ml-2 inline" size={15}/></Link><a href="#story" className="rounded-full border border-white/40 px-8 py-4 text-[10px] font-bold uppercase tracking-[.2em] transition hover:border-gold hover:text-gold">Our story</a></div><div className="mt-14 flex gap-8 text-xs text-white/60"><span><Star className="mr-2 inline text-gold" size={14}/> 4.8 guest rating</span><span><Clock3 className="mr-2 inline text-gold" size={14}/> Freshly prepared</span></div></motion.div><motion.div initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} transition={{duration:1}} className="hidden md:block"><div className="relative ml-auto max-w-[430px]"><div className="aspect-[4/5] w-full overflow-hidden rounded-t-[220px] bg-[#244238] shadow-2xl">{p.settings?.hero_image?<img className="h-full w-full object-cover" src={p.settings.hero_image} alt="Savora dining"/>:<div className="grid h-full place-items-center p-10 text-center font-display text-4xl text-gold">Upload your hero image in Django Admin</div>}</div><div className="absolute -bottom-7 -left-12 rounded-full border border-gold/50 bg-forest p-7 text-center"><span className="block font-display text-4xl text-gold">01</span><span className="eyebrow text-white/60">Made with care</span></div></div></motion.div></div><div className="absolute bottom-0 left-0 h-24 w-full bg-gradient-to-t from-cream to-transparent"/></section>
 <section className="container-shell grid gap-8 py-20 md:grid-cols-3">{p.features.map(x=><div className="border-t border-gold/50 pt-5" key={x.id}><span className="font-display text-3xl text-gold">{x.number}</span><h3 className="mt-4 font-display text-2xl">{x.title}</h3><p className="mt-2 text-sm text-ink/55">{x.description}</p></div>)}</section>
 <section id="story" className="bg-[#ede6d9] py-24"><div className="container-shell grid items-center gap-14 md:grid-cols-2"><div className="h-[470px] overflow-hidden rounded-sm bg-[#244238] shadow-soft">{p.settings?.story_image?<img className="h-full w-full object-cover" src={p.settings.story_image} alt="Savora story"/>:<div className="grid h-full place-items-center p-8 text-center font-display text-3xl text-gold">Upload story image in Django Admin</div>}</div><div><p className="eyebrow text-gold">The Savora story</p><h2 className="section-title mt-5">A place for the <em>love of food.</em></h2><p className="mt-6 text-sm leading-8 text-ink/60">We believe memorable dining begins with simple things: beautiful ingredients, careful craft and the joy of sharing a meal. Savora brings familiar comfort and a little discovery to every table.</p><a href="#visit" className="mt-8 inline-flex items-center border-b border-gold pb-2 text-xs font-bold uppercase tracking-widest">Come say hello <ArrowUpRight className="ml-3" size={16}/></a></div></div></section>
 <section id="menu" className="container-shell py-24"><div className="flex flex-wrap items-end justify-between gap-6"><div><p className="eyebrow text-gold">From our kitchen</p><h2 className="section-title mt-4">Guest <em>favourites.</em></h2></div><Link to="/menu" className="text-xs font-bold uppercase tracking-widest text-forest">View full menu <ArrowRight className="ml-2 inline" size={15}/></Link></div><div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{p.dishes.slice(0,3).map(d=><DishCard key={d.id} dish={d} add={p.add}/>)}</div><div className="mt-10 flex flex-wrap gap-3"><Link to="/reservations" className="rounded-full bg-forest px-7 py-4 text-xs font-bold uppercase tracking-widest text-white">Reserve a table</Link><Link to="/reviews" className="rounded-full border border-gold px-7 py-4 text-xs font-bold uppercase tracking-widest text-forest">Guest reviews</Link></div></section>
 <section id="experience" className="bg-forest py-20 text-white"><div className="container-shell grid items-center gap-10 md:grid-cols-[1fr_auto]"><div><p className="eyebrow text-gold">Your table is waiting</p><h2 className="mt-4 max-w-2xl font-display text-4xl sm:text-5xl">Make tonight <em className="text-gold">delicious.</em></h2><p className="mt-4 text-sm text-white/55">Order your favourites for pickup or delivery.</p></div><Link to="/menu" className="rounded-full bg-gold px-8 py-4 text-center text-xs font-bold uppercase tracking-widest text-forest">Order online <ArrowUpRight className="ml-2 inline" size={16}/></Link></div></section>
 <section id="visit" className="container-shell grid gap-8 py-20 md:grid-cols-2"><div><p className="eyebrow text-gold">Visit Savora</p><h2 className="section-title mt-4">Come as you <em>are.</em></h2><p className="mt-5 text-sm leading-7 text-ink/60">{p.settings?.address || "Restaurant address"}<br/>{p.settings?.opening_hours || "Opening hours"}</p></div><div className="flex items-center gap-4 rounded-sm bg-[#e9e2d6] p-7"><MapPin className="text-gold" size={30}/><div><b className="font-display text-2xl">Find your way</b><p className="mt-1 text-sm text-ink/55">Add your exact Google Maps location before launch.</p></div></div></section></>
}
function DishCard({dish,add}){return <motion.article whileHover={{y:-6}} className="group overflow-hidden bg-white shadow-soft"><div className="relative overflow-hidden"><div className="h-64 overflow-hidden bg-[#e9e2d6]">{dish.image?<img src={dish.image} alt={dish.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>:<div className="grid h-full place-items-center text-xs uppercase tracking-widest text-ink/40">Image coming soon</div>}</div><span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-2 text-[9px] font-bold uppercase tracking-widest">{dish.is_vegetarian?'Veg':'Chef selection'}</span></div><div className="p-6"><div className="flex items-start justify-between gap-3"><h3 className="font-display text-2xl">{dish.name}</h3><b className="text-gold">{money(dish.price)}</b></div><p className="mt-3 min-h-[44px] text-xs leading-6 text-ink/55">{dish.description}</p><button onClick={()=>add(dish)} className="mt-5 flex w-full items-center justify-between border-t border-ink/10 pt-4 text-[10px] font-bold uppercase tracking-[.18em] hover:text-gold">Add to bag <Plus size={17}/></button></div></motion.article>}
function MenuPage(p){return <main className="container-shell min-h-[70vh] py-16"><p className="eyebrow text-gold">The menu</p><h1 className="section-title mt-4">Something <em>for every craving.</em></h1><div className="mt-8 flex flex-col gap-4 sm:flex-row"><input value={p.search} onChange={e=>p.setSearch(e.target.value)} placeholder="Search dishes..." className="input-field max-w-sm"/><div className="flex flex-wrap gap-2">{p.categories.map(c=><button key={c} onClick={()=>p.setCategory(c)} className={`rounded-full px-5 py-3 text-[10px] font-bold uppercase tracking-wider ${p.category===c?'bg-forest text-white':'bg-white text-ink/65'}`}>{c}</button>)}</div></div><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{p.filtered.map(d=><DishCard key={d.id} dish={d} add={p.add}/>)}</div>{p.filtered.length===0&&<p className="py-20 text-center text-ink/50">No dishes found. Try another search.</p>}</main>}
function CartPage(p){return <main className="container-shell min-h-[65vh] py-16"><p className="eyebrow text-gold">Your selection</p><h1 className="section-title mt-3">Your <em>bag.</em></h1>{p.cart.length===0?<div className="py-20 text-center"><ShoppingBag className="mx-auto text-gold" size={40}/><p className="mt-5 font-display text-2xl">Your bag is waiting for something delicious.</p><Link to="/menu" className="mt-6 inline-block rounded-full bg-forest px-7 py-4 text-xs uppercase tracking-widest text-white">Explore menu</Link></div>:<div className="mt-10 grid gap-10 lg:grid-cols-[1fr_350px]"><div className="space-y-4">{p.cart.map(x=><div key={x.id} className="flex items-center gap-4 bg-white p-4 shadow-sm"><div className="h-24 w-24 shrink-0 overflow-hidden bg-cream">{x.image&&<img src={x.image} alt={x.name} className="h-full w-full object-cover"/>}</div><div className="min-w-0 flex-1"><h3 className="font-display text-xl">{x.name}</h3><p className="mt-1 text-sm text-gold">{money(x.price)}</p></div><div className="flex items-center gap-3"><button onClick={()=>p.change(x.id,-1)}><Minus size={16}/></button><b>{x.qty}</b><button onClick={()=>p.change(x.id,1)}><Plus size={16}/></button></div></div>)}</div><aside className="h-fit bg-white p-7 shadow-soft"><h3 className="font-display text-2xl">Order summary</h3><div className="mt-6 flex justify-between text-sm"><span>Subtotal</span><b>{money(p.total)}</b></div><div className="mt-3 flex justify-between text-sm text-ink/55"><span>Taxes / delivery</span><span>Calculated at checkout</span></div><div className="mt-6 border-t pt-5"><div className="flex justify-between"><b>Total</b><b className="text-xl text-gold">{money(p.total)}</b></div></div><Link to="/checkout" className="mt-7 block rounded-full bg-forest py-4 text-center text-xs font-bold uppercase tracking-widest text-white">Continue to checkout <ArrowRight className="ml-2 inline" size={15}/></Link></aside></div>}</main>}

function Checkout({ cart, total }) {
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    order_type: "delivery",
    address: "",
    instructions: "",
    payment_method: "cod",
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState(null);
  const [paymentState, setPaymentState] = useState("pending");

  const nav = useNavigate();

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const orderResponse = await api.post("/orders/", {
        ...form,
        items: cart.map((x) => ({
          product: x.id,
          quantity: x.qty,
        })),
      });

      const orderId = orderResponse.data.id;

      if (form.payment_method === "razorpay") {
        const paymentResponse = await api.post(
          `/orders/${orderId}/create-qr/`
        );

        setPayment({
          ...paymentResponse.data,
          orderId,
        });

        setPaymentState("created");
      } else {
        localStorage.removeItem("savora_cart");
        nav(`/order-success/${orderId}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        "Could not create your order."
      );
    } finally {
      setBusy(false);
    }
  };

  const simulatePayment = async (action) => {
    if (!payment?.payment_id || busy) return;

    setBusy(true);
    setError("");

    try {
      const response = await api.post(
        `/payments/${payment.payment_id}/demo/`,
        { action }
      );

      setPaymentState(response.data.payment_status);

      if (action === "success") {
        localStorage.removeItem("savora_cart");
        nav(`/order-success/${payment.orderId}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Payment action failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const resetPayment = () => {
    setPayment(null);
    setPaymentState("pending");
    setError("");
  };

  return (
    <main className="container-shell min-h-[70vh] py-16">
      <p className="eyebrow text-gold">Almost there</p>

      <h1 className="section-title mt-3">
        Checkout <em>details.</em>
      </h1>

      {cart.length === 0 && !payment ? (
        <p className="mt-10">
          Your cart is empty.{" "}
          <Link className="underline" to="/menu">
            Browse menu
          </Link>
        </p>
      ) : payment ? (
        <div className="mt-10 grid gap-8 bg-white p-8 shadow-soft md:grid-cols-[1fr_340px]">
          <div>
            <p className="eyebrow text-gold">Savora demo payment</p>

            <h2 className="mt-3 font-display text-3xl">
              Complete your payment
            </h2>

            <p className="mt-3 text-sm leading-7 text-ink/60">
              This is a local payment simulation. No real UPI
              transaction or money transfer will happen.
            </p>

            <div className="mt-7 rounded bg-cream p-6">
              <p className="text-xs uppercase tracking-widest text-ink/50">
                Order reference
              </p>

              <h3 className="mt-2 font-display text-3xl">
                #{payment.orderId}
              </h3>

              <p className="mt-5 text-sm text-ink/60">
                Amount to pay
              </p>

              <h2 className="mt-1 text-3xl font-bold text-gold">
                {money(payment.amount)}
              </h2>

              <p className="mt-5 text-sm">
                Payment status:{" "}
                <b className="capitalize">{paymentState}</b>
              </p>
            </div>

            {paymentState === "created" && (
              <div className="mt-7 space-y-3">
                <p className="text-sm font-semibold">
                  Choose a demo payment result:
                </p>

                <button
                  disabled={busy}
                  onClick={() => simulatePayment("success")}
                  className="w-full rounded-full bg-forest py-4 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-50"
                >
                  {busy ? "Processing..." : "Simulate successful payment"}
                </button>

                <button
                  disabled={busy}
                  onClick={() => simulatePayment("failed")}
                  className="w-full rounded-full border border-red-300 py-4 text-xs font-bold uppercase tracking-widest text-red-700 disabled:opacity-50"
                >
                  Simulate failed payment
                </button>

                <button
                  disabled={busy}
                  onClick={() => simulatePayment("cancelled")}
                  className="w-full rounded-full border border-ink/20 py-4 text-xs font-bold uppercase tracking-widest text-ink disabled:opacity-50"
                >
                  Cancel demo payment
                </button>
              </div>
            )}

            {(paymentState === "failed" ||
              paymentState === "cancelled") && (
              <div className="mt-6 rounded bg-red-50 p-5">
                <p className="text-sm font-semibold text-red-700">
                  {paymentState === "failed"
                    ? "Demo payment failed."
                    : "Demo payment cancelled."}
                </p>

                <button
                  onClick={resetPayment}
                  className="mt-4 rounded-full bg-forest px-6 py-3 text-xs font-bold uppercase tracking-widest text-white"
                >
                  Try again
                </button>
              </div>
            )}

            {error && (
              <p className="mt-5 text-sm text-red-700">{error}</p>
            )}

            <button
              onClick={() => nav("/menu")}
              className="mt-7 border-b border-gold pb-2 text-xs uppercase tracking-widest"
            >
              Back to menu
            </button>
          </div>

          <aside className="h-fit bg-cream p-6">
            <h3 className="font-display text-2xl">Order summary</h3>
            <p className="mt-4 text-sm text-ink/60">
              This order uses Savora's local mock payment system.
              It does not connect to Razorpay or any bank.
            </p>
          </aside>
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="mt-10 grid gap-10 lg:grid-cols-[1fr_350px]"
        >
          <div className="space-y-5 bg-white p-7 shadow-soft">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="field-label">
                Full name
                <input
                  required
                  name="customer_name"
                  value={form.customer_name}
                  onChange={update}
                  className="input-field"
                  placeholder="Your name"
                />
              </label>

              <label className="field-label">
                Phone number
                <input
                  required
                  pattern="[0-9+ -]{10,16}"
                  name="phone"
                  value={form.phone}
                  onChange={update}
                  className="input-field"
                  placeholder="Mobile number"
                />
              </label>
            </div>

            <label className="field-label">
              Order type
              <select
                name="order_type"
                value={form.order_type}
                onChange={update}
                className="input-field"
              >
                <option value="delivery">Home delivery</option>
                <option value="takeaway">Takeaway / pickup</option>
              </select>
            </label>

            {form.order_type === "delivery" && (
              <label className="field-label">
                Delivery address
                <textarea
                  required
                  name="address"
                  value={form.address}
                  onChange={update}
                  className="input-field min-h-24"
                  placeholder="House, street, area, city, PIN code"
                />
              </label>
            )}

            <label className="field-label">
              Special instructions
              <textarea
                name="instructions"
                value={form.instructions}
                onChange={update}
                className="input-field min-h-20"
              />
            </label>

            <div>
              <p className="field-label">Payment method</p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="cursor-pointer border p-4">
                  <input
                    type="radio"
                    name="payment_method"
                    value="cod"
                    checked={form.payment_method === "cod"}
                    onChange={update}
                  />
                  <b className="ml-2 text-sm">Cash on delivery</b>
                </label>

                <label className="cursor-pointer border p-4">
                  <input
                    type="radio"
                    name="payment_method"
                    value="razorpay"
                    checked={form.payment_method === "razorpay"}
                    onChange={update}
                  />
                  <b className="ml-2 text-sm">Demo online payment</b>
                </label>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-700">{error}</p>
            )}

            <button
              disabled={busy}
              className="rounded-full bg-forest px-8 py-4 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-50"
            >
              {busy
                ? "Processing..."
                : form.payment_method === "cod"
                  ? "Place cash order"
                  : "Continue to demo payment"}
            </button>
          </div>

          <aside className="h-fit bg-white p-7 shadow-soft">
            <h3 className="font-display text-2xl">Your order</h3>

            {cart.map((x) => (
              <div
                key={x.id}
                className="mt-4 flex justify-between gap-3 text-sm"
              >
                <span>{x.qty} × {x.name}</span>
                <b>{money(x.qty * Number(x.price))}</b>
              </div>
            ))}

            <div className="mt-6 flex justify-between border-t pt-5">
              <b>Items subtotal</b>
              <b className="text-xl text-gold">{money(total)}</b>
            </div>

            <p className="mt-3 text-xs text-ink/50">
              Delivery fee and tax are calculated by the server.
            </p>
          </aside>
        </form>
      )}
    </main>
  );
}

function Success(){const {id}=useParams();return <main className="container-shell grid min-h-[65vh] place-items-center py-20 text-center"><div><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-forest text-gold"><Check size={30}/></div><p className="eyebrow mt-7 text-gold">Order received</p><h1 className="mt-3 font-display text-5xl">Thank you.</h1><p className="mt-4 text-sm text-ink/60">Your order reference is <b>#{id}</b>. The restaurant will contact you to confirm.</p><Link to="/" className="mt-8 inline-block rounded-full bg-forest px-8 py-4 text-xs uppercase tracking-widest text-white">Back to home</Link></div></main>}
export default App

function ReservationPage(){
 const [form,setForm]=useState({customer_name:'',email:'',phone:'',reservation_date:'',reservation_time:'19:00',guests:2,occasion:'',notes:''}),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
 const update=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=async e=>{e.preventDefault();setBusy(true);setError('');setMessage('');try{const r=await api.post('/reservations/',{...form,guests:Number(form.guests)});setMessage(`Your request #${r.data.id} has been received. The restaurant will contact you to confirm.`);setForm({customer_name:'',email:'',phone:'',reservation_date:'',reservation_time:'19:00',guests:2,occasion:'',notes:''})}catch(err){setError(err.response?.data?.reservation_date?.[0]||err.response?.data?.detail||'Could not send reservation. Please try again.')}finally{setBusy(false)}};
 return <main className="container-shell min-h-[70vh] py-16"><p className="eyebrow text-gold">A seat at Savora</p><h1 className="section-title mt-4">Reserve your <em>table.</em></h1><p className="mt-5 max-w-xl text-sm leading-7 text-ink/60">Send us your preferred date and time. Your reservation remains pending until our team confirms it.</p><form onSubmit={submit} className="mt-10 grid gap-5 bg-white p-6 shadow-soft sm:grid-cols-2 sm:p-9"><label className="field-label">Full name<input required name="customer_name" value={form.customer_name} onChange={update} className="input-field"/></label><label className="field-label">Phone number<input required name="phone" value={form.phone} onChange={update} className="input-field"/></label><label className="field-label">Email (optional)<input type="email" name="email" value={form.email} onChange={update} className="input-field"/></label><label className="field-label">Guests<select name="guests" value={form.guests} onChange={update} className="input-field">{Array.from({length:20},(_,i)=><option key={i} value={i+1}>{i+1} {i===0?'guest':'guests'}</option>)}</select></label><label className="field-label">Date<input required type="date" min={new Date().toISOString().slice(0,10)} name="reservation_date" value={form.reservation_date} onChange={update} className="input-field"/></label><label className="field-label">Preferred time<input required type="time" name="reservation_time" value={form.reservation_time} onChange={update} className="input-field"/></label><label className="field-label sm:col-span-2">Occasion (optional)<input name="occasion" value={form.occasion} onChange={update} className="input-field" placeholder="Birthday, anniversary..."/></label><label className="field-label sm:col-span-2">Special requests<textarea name="notes" value={form.notes} onChange={update} className="input-field min-h-24"/></label>{error&&<p className="sm:col-span-2 text-sm text-red-700">{error}</p>}{message&&<p className="sm:col-span-2 rounded bg-[#edf3ed] p-4 text-sm text-forest">{message}</p>}<button disabled={busy} className="rounded-full bg-forest px-8 py-4 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-50 sm:col-span-2">{busy?'Sending request...':'Request reservation'}</button></form></main>
}
function ReviewsPage(){
 const [reviews,setReviews]=useState([]),[form,setForm]=useState({customer_name:'',rating:5,comment:''}),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{api.get('/reviews/').then(r=>setReviews(r.data.results||r.data)).catch(()=>setReviews([]))},[]);
 const submit=async e=>{e.preventDefault();setBusy(true);setMessage('');setError('');try{await api.post('/reviews/',{...form,rating:Number(form.rating)});setMessage('Thank you. Your review has been submitted and will appear after our team approves it.');setForm({customer_name:'',rating:5,comment:''})}catch(err){setError('Could not submit your review. Please try again.')}finally{setBusy(false)}};
 const average=reviews.length?reviews.reduce((a,r)=>a+r.rating,0)/reviews.length:0;
 return <main className="container-shell min-h-[70vh] py-16"><p className="eyebrow text-gold">Kind words, shared moments</p><h1 className="section-title mt-4">Guest <em>reviews.</em></h1><div className="mt-8 flex items-center gap-4 rounded bg-forest p-6 text-white"><div className="font-display text-5xl text-gold">{average?average.toFixed(1):'—'}</div><div><div className="flex text-gold">{[1,2,3,4,5].map(n=><Star key={n} size={17} fill={n<=Math.round(average)?'currentColor':'none'}/>)}</div><p className="mt-1 text-xs text-white/60">{reviews.length} published {reviews.length===1?'review':'reviews'}</p></div></div><div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]"><section className="space-y-4">{reviews.length?reviews.map(r=><article key={r.id} className="border-b border-ink/10 bg-white p-6"><div className="flex items-center justify-between gap-4"><h3 className="font-display text-2xl">{r.customer_name}</h3><div className="flex text-gold">{[1,2,3,4,5].map(n=><Star key={n} size={14} fill={n<=r.rating?'currentColor':'none'}/>)}</div></div><p className="mt-3 text-sm leading-7 text-ink/65">{r.comment}</p></article>):<p className="bg-white p-8 text-sm text-ink/55">No published reviews yet. Be the first to share your experience.</p>}</section><form onSubmit={submit} className="h-fit bg-white p-6 shadow-soft"><p className="eyebrow text-gold">Your experience</p><h2 className="mt-3 font-display text-3xl">Leave a review</h2><label className="field-label mt-6">Your name<input required name="customer_name" value={form.customer_name} onChange={e=>setForm({...form,customer_name:e.target.value})} className="input-field"/></label><label className="field-label mt-5">Your rating<select name="rating" value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})} className="input-field"><option value="5">★★★★★ — Excellent</option><option value="4">★★★★☆ — Very good</option><option value="3">★★★☆☆ — Good</option><option value="2">★★☆☆☆ — Fair</option><option value="1">★☆☆☆☆ — Poor</option></select></label><label className="field-label mt-5">Your review<textarea required minLength="8" name="comment" value={form.comment} onChange={e=>setForm({...form,comment:e.target.value})} className="input-field min-h-32" placeholder="Tell us what you loved..."/></label>{error&&<p className="mt-4 text-sm text-red-700">{error}</p>}{message&&<p className="mt-4 bg-[#edf3ed] p-3 text-sm text-forest">{message}</p>}<button disabled={busy} className="mt-5 w-full rounded-full bg-forest px-6 py-4 text-xs font-bold uppercase tracking-widest text-white">{busy?'Submitting...':'Submit review'}</button></form></div></main>
}
