import { createClient } from '@supabase/supabase-js';
import './style.css';

const env = import.meta.env;
const supabase = env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
  ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY)
  : null;

const $ = (s, root=document) => root.querySelector(s);
const money = n => new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',maximumFractionDigits:0}).format(Number(n)||0);
const fallback = [
  {id:'demo1',name:'Wireless Bluetooth Headphones',category:'Electronics',price:2499,compare_price:3499,stock:20,image_url:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900',description:'Comfortable everyday wireless audio.'},
  {id:'demo2',name:'Everyday Classic Watch',category:'Fashion',price:1899,compare_price:2599,stock:12,image_url:'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900',description:'A clean, versatile everyday style.'},
  {id:'demo3',name:'Minimal Desk Lamp',category:'Home',price:1599,compare_price:1999,stock:8,image_url:'https://images.unsplash.com/photo-1507477739108-0d7b3a7e2f5d?w=900',description:'A simple lamp for your workspace.'},
  {id:'demo4',name:'Travel Backpack',category:'Accessories',price:3299,compare_price:3999,stock:15,image_url:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900',description:'Roomy storage for everyday travel.'}
];
let products = [];
let cart = JSON.parse(localStorage.getItem('mma-cart') || '[]');
let category = 'All';
let search = '';
let adminMode = false;
let session = null;

function appShell(){
  $('#app').innerHTML = `
    <header class="topbar"><a class="brand" href="#"><span class="brand-mark">M</span><span>MOIZ MART <b>ARENA</b></span></a>
      <nav><a href="#shop">Shop</a><a href="#categories">Categories</a><a href="#footer">Contact</a></nav>
      <div class="head-actions"><button class="icon-btn" id="adminBtn" aria-label="Admin">♙ <span>Admin</span></button><button class="cart-btn" id="cartBtn">🛒 <span>Cart</span><i id="cartCount">0</i></button></div>
    </header>
    <main>
      <section class="hero"><div class="hero-copy"><span class="eyebrow">THE EVERYDAY DISCOVERY STORE</span><h1>Find your next<br><em>favourite thing.</em></h1><p>Discover useful finds, fresh styles and everyday essentials — all in one place.</p><a class="primary-btn" href="#shop">Explore products <span>↗</span></a><div class="hero-note">A smarter way to shop online.</div></div><div class="hero-art"><div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div><div class="hero-product"><span>ARENA<br>FINDS</span><b>✦</b></div><div class="float-tag tag-one">GOOD FINDS<br><strong>LIVE HERE</strong></div><div class="float-tag tag-two">MOIZ MART<br><strong>ARENA ↗</strong></div></div></section>
      <section class="trust-row"><div>✦ <span>Curated everyday finds</span></div><div>▣ <span>Cash on delivery</span></div><div>⌂ <span>Delivery across Pakistan</span></div></section>
      <section class="section" id="categories"><div class="section-head"><div><span class="eyebrow">BROWSE YOUR WAY</span><h2>Shop by category</h2></div><p>Little upgrades. Big everyday energy.</p></div><div class="category-grid" id="categoryGrid"></div></section>
      <section class="section shop-section" id="shop"><div class="section-head"><div><span class="eyebrow">THE ARENA EDIT</span><h2>Popular products</h2></div><label class="search"><span>⌕</span><input id="searchInput" placeholder="Search products..." /></label></div><div class="filters" id="filters"></div><div class="product-grid" id="productGrid"></div></section>
      <section class="banner"><div><span class="eyebrow">SHOP WITH CONFIDENCE</span><h2>Good finds.<br>Easy checkout.</h2><p>Choose your favourites and place your order with Cash on Delivery.</p></div><div class="banner-stamp">MMA<br><b>✦</b><small>YOUR SHOPPING ARENA</small></div></section>
    </main>
    <footer id="footer"><div class="brand"><span class="brand-mark">M</span><span>MOIZ MART <b>ARENA</b></span></div><p>Everyday discoveries, all in one arena.</p><small>© ${new Date().getFullYear()} MOIZ MART ARENA. Store setup in progress.</small></footer>
    <div class="drawer-backdrop" id="backdrop"></div><aside class="drawer" id="cartDrawer"><div class="drawer-head"><h3>Your cart</h3><button class="close" data-close>×</button></div><div id="cartContents"></div></aside>
    <div class="modal-backdrop" id="modalBackdrop"><div class="modal" id="modal"></div></div>
    <div id="toast" class="toast" role="status"></div>`;
  $('#adminBtn').onclick = openAdmin;
  $('#cartBtn').onclick = openCart;
  $('#backdrop').onclick = closeCart;
  $('[data-close]').onclick = closeCart;
  $('#searchInput').addEventListener('input', e=>{search=e.target.value.toLowerCase();renderProducts();});
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}
function renderCategories(){
  const cats=['Electronics','Fashion','Home','Accessories'];
  $('#categoryGrid').innerHTML=cats.map((c,i)=>`<button class="category-card cat-${i}" data-cat="${c}"><span>${['⌁','✦','⌂','▧'][i]}</span><b>${c}</b><small>Explore collection ↗</small></button>`).join('');
  $('#categoryGrid').querySelectorAll('button').forEach(b=>b.onclick=()=>{category=b.dataset.cat;$('#shop').scrollIntoView({behavior:'smooth'});renderProducts();});
}
function renderFilters(){
  const cats=['All',...new Set(products.map(p=>p.category).filter(Boolean))];
  $('#filters').innerHTML=cats.map(c=>`<button class="filter ${category===c?'active':''}" data-cat="${c}">${c}</button>`).join('');
  $('#filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{category=b.dataset.cat;renderProducts();});
}
function renderProducts(){
  renderFilters();
  const list=products.filter(p=>(category==='All'||p.category===category)&&(`${p.name} ${p.description} ${p.category}`).toLowerCase().includes(search));
  $('#productGrid').innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image"><img src="${escapeAttr(p.image_url||'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900')}" alt="${escapeAttr(p.name)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900'"><span class="product-category">${escapeHtml(p.category||'General')}</span><button class="quick-add" data-add="${p.id}" ${p.stock<=0?'disabled':''}>＋</button></div><div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||'A great find for everyday life.')}</p><div class="price-row"><strong>${money(p.price)}</strong>${p.compare_price?`<del>${money(p.compare_price)}</del>`:''}</div><small class="stock">${p.stock>0?`${p.stock} available`:'Out of stock'}</small></div></article>`).join(''):'<div class="empty">No products found. Try another search or category.</div>';
  $('#productGrid').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
}
function escapeHtml(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function escapeAttr(s=''){return escapeHtml(s);}
function persistCart(){localStorage.setItem('mma-cart',JSON.stringify(cart));updateCartCount();}
function updateCartCount(){$('#cartCount').textContent=cart.reduce((n,x)=>n+x.quantity,0);}
function addToCart(id){
  const p=products.find(x=>x.id===id);if(!p||p.stock<=0)return;
  const item=cart.find(x=>x.id===id);if(item)item.quantity=Math.min(item.quantity+1,p.stock);else cart.push({id,quantity:1});
  persistCart();toast('Added to your cart.');
}
function openCart(){renderCart();$('#backdrop').classList.add('show');$('#cartDrawer').classList.add('open');}
function closeCart(){$('#backdrop').classList.remove('show');$('#cartDrawer').classList.remove('open');}
function renderCart(){
  const lines=cart.map(c=>({...c,product:products.find(p=>p.id===c.id)})).filter(x=>x.product);
  const subtotal=lines.reduce((n,x)=>n+x.product.price*x.quantity,0);
  $('#cartContents').innerHTML=lines.length?`${lines.map(x=>`<div class="cart-line"><img src="${escapeAttr(x.product.image_url)}" alt=""><div><b>${escapeHtml(x.product.name)}</b><strong>${money(x.product.price)}</strong><div class="qty"><button data-qty="${x.id}" data-delta="-1">−</button><span>${x.quantity}</span><button data-qty="${x.id}" data-delta="1">＋</button></div></div><button class="remove" data-remove="${x.id}">×</button></div>`).join('')}<div class="cart-total"><div><span>Subtotal</span><b>${money(subtotal)}</b></div><div><span>Delivery</span><b>${money(250)}</b></div><div class="grand"><span>Total</span><b>${money(subtotal+250)}</b></div><button class="primary-btn full" id="checkoutBtn">Proceed to checkout ↗</button><small class="muted">Payment method: Cash on Delivery</small></div>`:'<div class="empty">Your cart is waiting for a great find.</div>';
  $('#cartContents').querySelectorAll('[data-qty]').forEach(b=>b.onclick=()=>{const c=cart.find(x=>x.id===b.dataset.qty),p=products.find(x=>x.id===b.dataset.qty);if(c){c.quantity=Math.max(0,Math.min(p?.stock||20,c.quantity+Number(b.dataset.delta)));if(!c.quantity)cart=cart.filter(x=>x.id!==c.id);persistCart();renderCart();}});
  $('#cartContents').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==b.dataset.remove);persistCart();renderCart();});
  const cb=$('#checkoutBtn');if(cb)cb.onclick=openCheckout;
}
function openModal(html){$('#modal').innerHTML=html;$('#modalBackdrop').classList.add('show');}
function closeModal(){$('#modalBackdrop').classList.remove('show');}
$('#app').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal();});
function openCheckout(){
  const total=cart.reduce((n,c)=>n+(products.find(p=>p.id===c.id)?.price||0)*c.quantity,0)+250;
  openModal(`<button class="close modal-close" id="modalClose">×</button><span class="eyebrow">ALMOST YOURS</span><h2>Delivery details</h2><p class="muted">Your order total is <b>${money(total)}</b> including PKR 250 delivery.</p><form id="checkoutForm" class="form-grid"><label>Full name<input name="name" required minlength="2" placeholder="Your name"></label><label>Phone number<input name="phone" required minlength="7" placeholder="03XX XXXXXXX"></label><label>Email (optional)<input name="email" type="email" placeholder="you@example.com"></label><label>City<input name="city" required placeholder="Your city"></label><label class="wide">Complete delivery address<textarea name="address" required minlength="8" rows="2" placeholder="House, street, area..."></textarea></label><label class="wide">Order note (optional)<textarea name="notes" rows="2" placeholder="Any delivery instructions"></textarea></label><div class="payment-note wide">▣ Cash on Delivery <small>Pay when your parcel arrives.</small></div><button class="primary-btn full wide" type="submit">Place order · ${money(total)}</button></form>`);
  $('#modalClose').onclick=closeModal;
  $('#checkoutForm').onsubmit=submitOrder;
}
async function submitOrder(e){
  e.preventDefault();if(!supabase){toast('Connect Supabase before placing real orders.');return;}
  const f=new FormData(e.currentTarget),items=cart.map(c=>({id:c.id,quantity:c.quantity}));
  const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Placing order...';
  const {data,error}=await supabase.rpc('place_order',{p_customer_name:f.get('name'),p_phone:f.get('phone'),p_email:f.get('email')||'',p_address:f.get('address'),p_city:f.get('city'),p_notes:f.get('notes')||'',p_items:items});
  btn.disabled=false;btn.textContent='Place order';
  if(error){toast(error.message);return;}
  cart=[];persistCart();closeModal();closeCart();openModal(`<div class="success-mark">✓</div><span class="eyebrow">ORDER RECEIVED</span><h2>Thank you!</h2><p>Your order has been placed successfully.</p><div class="order-code">${escapeHtml(data)}</div><p class="muted">Keep this order code for your records. Our team will contact you to confirm delivery.</p><button class="primary-btn full" id="doneBtn">Continue shopping</button>`);$('#doneBtn').onclick=closeModal;
}
async function openAdmin(){
  if(!supabase){openModal(`<button class="close modal-close" id="modalClose">×</button><h2>Admin setup</h2><p>Connect your Supabase project first. Follow the README included in this project ZIP.</p>`);$('#modalClose').onclick=closeModal;return;}
  const {data:{session:s}}=await supabase.auth.getSession();session=s;
  if(!session){adminLogin();return;}
  const {data:profile}=await supabase.from('profiles').select('role').eq('id',session.user.id).maybeSingle();
  if(profile?.role!=='admin'){openModal(`<button class="close modal-close" id="modalClose">×</button><h2>Admin access required</h2><p>This account is not marked as an admin yet. Add its user UUID to <code>profiles</code> with role <b>admin</b> in Supabase.</p><button class="secondary-btn full" id="signout">Sign out</button>`);$('#modalClose').onclick=closeModal;$('#signout').onclick=async()=>{await supabase.auth.signOut();closeModal();};return;}
  adminDashboard();
}
function adminLogin(){
  openModal(`<button class="close modal-close" id="modalClose">×</button><span class="eyebrow">STORE CONTROL</span><h2>Admin access</h2><form id="loginForm" class="form-grid"><label class="wide">Email<input name="email" type="email" required placeholder="admin@email.com"></label><label class="wide">Password<input name="password" type="password" required minlength="6"></label><button class="primary-btn full wide" type="submit">Sign in</button><button class="text-btn wide" type="button" id="signupBtn">Create admin account</button></form><p class="muted tiny">Create an account once, then promote its user UUID to admin using the README instructions.</p>`);
  $('#modalClose').onclick=closeModal;
  $('#loginForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {error}=await supabase.auth.signInWithPassword({email:f.get('email'),password:f.get('password')});if(error)toast(error.message);else openAdmin();};
  $('#signupBtn').onclick=async()=>{const f=new FormData($('#loginForm'));if(!f.get('email')||!f.get('password')){toast('Enter email and password first.');return;}const {error}=await supabase.auth.signUp({email:f.get('email'),password:f.get('password')});if(error)toast(error.message);else toast('Account created. Check email if confirmation is enabled.');};
}
async function adminDashboard(){
  const [{data:ps},{data:os}] = await Promise.all([supabase.from('products').select('*').order('created_at',{ascending:false}),supabase.from('orders').select('*').order('created_at',{ascending:false})]);
  openModal(`<div class="admin-head"><div><span class="eyebrow">MOIZ MART ARENA</span><h2>Store dashboard</h2></div><button class="close" id="modalClose">×</button></div><div class="admin-tabs"><button class="active" data-tab="products">Products (${ps?.length||0})</button><button data-tab="orders">Orders (${os?.length||0})</button></div><div id="adminContent"></div><button class="text-btn signout" id="signout">Sign out</button>`);
  $('#modalClose').onclick=closeModal;$('#signout').onclick=async()=>{await supabase.auth.signOut();closeModal();toast('Signed out.');};
  const showProducts=()=>{
    $('#adminContent').innerHTML=`<div class="admin-toolbar"><p class="muted">Manage your product catalogue.</p><button class="primary-btn" id="addProduct">＋ Add product</button></div><div class="admin-list">${(ps||[]).map(p=>`<div class="admin-row"><img src="${escapeAttr(p.image_url)}" alt=""><div><b>${escapeHtml(p.name)}</b><small>${money(p.price)} · Stock ${p.stock}</small></div><button class="secondary-btn" data-edit="${p.id}">Edit</button><button class="remove" data-delete="${p.id}">×</button></div>`).join('')||'<p>No products yet. Add your first product.</p>'}</div>`;
    $('#addProduct').onclick=()=>productForm();
    $('#adminContent').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>productForm(ps.find(p=>p.id===b.dataset.edit)));
    $('#adminContent').querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this product?'))return;const {error}=await supabase.from('products').delete().eq('id',b.dataset.delete);if(error)toast(error.message);else{toast('Product deleted.');adminDashboard();loadProducts();}});
  };
  const showOrders=()=>{
    $('#adminContent').innerHTML=`<div class="admin-list">${(os||[]).map(o=>`<div class="order-admin"><div><b>${escapeHtml(o.order_code)}</b><small>${escapeHtml(o.customer_name)} · ${escapeHtml(o.phone)} · ${escapeHtml(o.city)}</small><small>${escapeHtml(o.address)}</small><strong>${money(o.total)}</strong></div><select data-status="${o.id}">${['New','Confirmed','Packed','Shipped','Delivered','Cancelled'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></div>`).join('')||'<p>No orders yet.</p>'}</div>`;
    $('#adminContent').querySelectorAll('[data-status]').forEach(s=>s.onchange=async()=>{const {error}=await supabase.from('orders').update({status:s.value}).eq('id',s.dataset.status);toast(error?error.message:'Order status updated.');});
  };
  showProducts();
  $('#modal').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{$('#modal').querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));b.dataset.tab==='products'?showProducts():showOrders();});
}
function productForm(p={}){
  openModal(`<button class="close modal-close" id="modalClose">×</button><span class="eyebrow">CATALOGUE</span><h2>${p.id?'Edit':'Add'} product</h2><form id="productForm" class="form-grid"><label class="wide">Product name<input name="name" required value="${escapeAttr(p.name||'')}"></label><label>Category<input name="category" required value="${escapeAttr(p.category||'General')}"></label><label>Price (PKR)<input name="price" type="number" min="0" required value="${p.price??''}"></label><label>Compare price<input name="compare_price" type="number" min="0" value="${p.compare_price??''}"></label><label>Stock quantity<input name="stock" type="number" min="0" required value="${p.stock??0}"></label><label class="wide">Image URL<input name="image_url" type="url" value="${escapeAttr(p.image_url||'')}" placeholder="https://..."></label><label class="wide">Description<textarea name="description" rows="3">${escapeHtml(p.description||'')}</textarea></label><button class="primary-btn full wide" type="submit">Save product</button></form>`);
  $('#modalClose').onclick=()=>adminDashboard();
  $('#productForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const row={name:f.get('name'),category:f.get('category'),price:Number(f.get('price')),compare_price:f.get('compare_price')?Number(f.get('compare_price')):null,stock:Number(f.get('stock')),image_url:f.get('image_url'),description:f.get('description'),active:true};const q=p.id?supabase.from('products').update(row).eq('id',p.id):supabase.from('products').insert(row);const {error}=await q;if(error)toast(error.message);else{toast('Product saved.');await loadProducts();adminDashboard();}};
}
async function loadProducts(){
  if(supabase){const {data,error}=await supabase.from('products').select('*').eq('active',true).order('created_at',{ascending:false});if(!error)products=data||[];else products=fallback;}else products=fallback;
  renderProducts();renderCategories();
}
appShell();renderCategories();loadProducts();updateCartCount();
