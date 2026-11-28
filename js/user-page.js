(()=>{
const sb=window.supabaseClient;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function render(){
const u=window.LGAuth&&LGAuth.getUser();const root=document.getElementById('main-view');
if(!u){root.innerHTML='<section class="auth-shell"><h2>Please log in to view your account</h2><button class="btn-gold" onclick="navigate(\'#/auth\')">Login / Create Account</button></section>';return;}
root.innerHTML='<section class="auth-shell">Loading account…</section>';
const r=await Promise.all([sb.from('profiles').select('full_name,email,phone,created_at').eq('id',u.id).maybeSingle(),sb.from('cart').select('product_id,quantity,products(name)').eq('user_id',u.id),sb.from('wishlist').select('product_id,products(name)').eq('user_id',u.id),sb.from('orders').select('id,total_amount,order_status,created_at,order_items(product_name,quantity)').eq('user_id',u.id).order('created_at',{ascending:false})]);
const p=r[0].data||{},c=r[1].data||[],w=r[2].data||[],o=r[3].data||[];
root.innerHTML='<div class="section-header"><h1 class="section-title">My <span>Account</span></h1><button class="btn-ghost" onclick="LGAuth.signOut()">Sign Out</button></div>'+
'<section class="form-card" style="margin-bottom:18px"><h3 style="color:var(--gold)">Profile Details</h3><p>Email: '+esc(u.email)+'</p><div class="form-group"><label>Full name</label><input id="user-full-name" maxlength="120" value="'+esc(p.full_name||u.user_metadata?.full_name||'')+'"></div><div class="form-group"><label>Phone</label><input id="user-phone" maxlength="20" value="'+esc(p.phone||'')+'"></div><button class="btn-gold" onclick="LGUserPage.saveProfile()">Save Profile</button></section>'+
'<section class="form-card" style="margin-bottom:18px"><h3 style="color:var(--gold)">Cart ('+c.length+')</h3>'+(c.length?c.map(x=>'<p>'+esc(x.products?.name||('Product '+x.product_id))+' — Qty '+x.quantity+'</p>').join(''):'<p>Your cart is empty.</p>')+'<button class="btn-ghost" onclick="navigate(\'#/cart\')">Open Cart</button></section>'+
'<section class="form-card" style="margin-bottom:18px"><h3 style="color:var(--gold)">Saved Items ('+w.length+')</h3>'+(w.length?w.map(x=>'<p>'+esc(x.products?.name||('Product '+x.product_id))+'</p>').join(''):'<p>No saved items yet.</p>')+'<button class="btn-ghost" onclick="navigate(\'#/wishlist\')">Open Wishlist</button></section>'+
'<section class="form-card"><h3 style="color:var(--gold)">My Orders ('+o.length+')</h3>'+(o.length?o.map(x=>'<div style="padding:10px 0;border-bottom:1px solid var(--c-border)"><strong>Order #'+x.id+'</strong> · '+esc(x.order_status)+'<p>'+new Date(x.created_at).toLocaleString()+' · ₹'+Number(x.total_amount).toLocaleString('en-IN')+'</p>'+(x.order_items||[]).map(y=>'<p>'+esc(y.product_name)+' × '+y.quantity+'</p>').join('')+'</div>').join(''):'<p>No orders yet.</p>')+'</section>';
r.forEach(x=>{if(x.error)console.error('Account page query:',x.error);});
}
async function saveProfile(){const u=window.LGAuth&&LGAuth.getUser();if(!u)return;const {error}=await sb.from('profiles').upsert({id:u.id,full_name:document.getElementById('user-full-name').value.trim(),phone:document.getElementById('user-phone').value.trim()||null,email:u.email},{onConflict:'id'});if(error){showToast('Profile update failed: '+error.message);return;}showToast('Profile updated');render();}
window.LGUserPage={render:render,saveProfile:saveProfile};
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#/user'))render();});
if(location.hash.startsWith('#/user'))render();
})();