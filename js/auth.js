(()=>{
  const sb=window.supabaseClient;
  const $=id=>document.getElementById(id);
  let user=null;

  function showMessage(message,type='error'){
    const node=$('auth-alert');
    if(node){node.className='auth-alert show '+type;node.textContent=message;}
  }

  function setTab(tab){
    const login=tab==='login';
    $('auth-login-tab')?.classList.toggle('active',login);
    $('auth-signup-tab')?.classList.toggle('active',!login);
    $('auth-login-form').style.display=login?'block':'none';
    $('auth-signup-form').style.display=login?'none':'block';
    $('auth-alert').className='auth-alert';
  }

  function render(){
    if(user){
      $('main-view').innerHTML='<section class="auth-shell"><h2 style="color:var(--gold)">Your Account</h2><p style="margin:14px 0;color:var(--text-muted)">'+escapeText(user.email||'')+'</p><button class="btn-gold auth-submit" onclick="LGAuth.signOut()">Sign Out</button></section>';
      return;
    }
    $('main-view').innerHTML=`
      <section class="auth-shell">
        <div style="text-align:center">
          <h1 style="color:var(--gold)">◆ LaptopGuard</h1>
          <h2>Welcome to your account</h2>
          <p style="color:var(--text-muted)">Create an account or sign in to save your cart and orders.</p>
        </div>
        <div class="auth-tabs">
          <button id="auth-login-tab" class="auth-tab active" type="button" onclick="LGAuth.setTab('login')">Sign In</button>
          <button id="auth-signup-tab" class="auth-tab" type="button" onclick="LGAuth.setTab('signup')">Create Account</button>
        </div>
        <div id="auth-alert" class="auth-alert" role="status" aria-live="polite"></div>
        <form id="auth-login-form">
          <div class="form-group"><label for="login-email">Email</label><input id="login-email" type="email" required autocomplete="email"></div>
          <div class="form-group"><label for="login-password">Password</label><input id="login-password" type="password" required autocomplete="current-password" minlength="6"></div>
          <button id="auth-login-submit" class="btn-gold auth-submit" type="submit">Sign In</button>
        </form>
        <form id="auth-signup-form" style="display:none">
          <div class="form-group"><label for="signup-name">Full name</label><input id="signup-name" type="text" required maxlength="120" autocomplete="name"></div>
          <div class="form-group"><label for="signup-email">Email</label><input id="signup-email" type="email" required autocomplete="email"></div>
          <div class="form-group"><label for="signup-password">Password (minimum 6 characters)</label><input id="signup-password" type="password" required minlength="6" autocomplete="new-password"></div>
          <button id="auth-signup-submit" class="btn-gold auth-submit" type="submit">Create Account</button>
        </form>
      </section>`;
    $('auth-login-form').addEventListener('submit',login);
    $('auth-signup-form').addEventListener('submit',signup);
  }

  function escapeText(value){
    return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  async function saveProfile(){
    if(!user)return;
    const result=await sb.from('profiles').upsert({
      id:user.id,
      full_name:user.user_metadata?.full_name||'',
      email:user.email||''
    },{onConflict:'id'});
    if(result.error)console.error('Profile save failed:',result.error.message);
  }

  async function syncSavedItems(){
    if(!user)return;
    const localCart=window.cart||[];
    const localWishlist=window.wishlist||[];
    const [cartResult,wishResult]=await Promise.all([
      sb.from('cart').select('product_id,quantity').eq('user_id',user.id),
      sb.from('wishlist').select('product_id').eq('user_id',user.id)
    ]);
    if(!cartResult.error){
      if(cartResult.data.length)window.cart=cartResult.data.map(row=>({id:Number(row.product_id),qty:row.quantity}));
      else if(localCart.length)await saveCart(localCart);
      localStorage.setItem('lg_cart',JSON.stringify(window.cart||[]));
    }
    if(!wishResult.error){
      if(wishResult.data.length)window.wishlist=wishResult.data.map(row=>Number(row.product_id));
      else if(localWishlist.length)await saveWishlist(localWishlist);
      localStorage.setItem('lg_wishlist',JSON.stringify(window.wishlist||[]));
    }
    window.updateBadges?.();
  }

  async function login(event){
    event.preventDefault();
    const button=$('auth-login-submit');
    button.disabled=true;button.textContent='Signing in…';
    try{
      const result=await sb.auth.signInWithPassword({
        email:$('login-email').value.trim(),
        password:$('login-password').value
      });
      if(result.error){
        const message=result.error.message||'Unable to sign in.';
        if(/email not confirmed/i.test(message)){
          showMessage('Email confirmation is still enabled in Supabase. The project owner must turn off Confirm email under Authentication → Sign In / Providers → Email.');
        }else if(/invalid login credentials/i.test(message)){
          showMessage('Email or password is incorrect. Check both details and try again.');
        }else if(/rate limit|too many requests/i.test(message)){
          showMessage('Too many attempts. Please wait a few minutes and try again.');
        }else showMessage(message);
        return;
      }
      user=result.data.user;
      await saveProfile();
      await syncSavedItems();
      showMessage('Sign in successful.','success');
      setTimeout(()=>navigate('#/'),500);
    }catch(error){
      console.error('Sign in error:',error);
      showMessage('Could not connect to Supabase. Check your internet connection and try again.');
    }finally{
      button.disabled=false;button.textContent='Sign In';
    }
  }

  async function signup(event){
    event.preventDefault();
    const button=$('auth-signup-submit');
    const fullName=$('signup-name').value.trim();
    const email=$('signup-email').value.trim();
    const password=$('signup-password').value;
    if(!fullName)return showMessage('Please enter your full name.');
    if(password.length<6)return showMessage('Password must contain at least 6 characters.');
    button.disabled=true;button.textContent='Creating account…';
    try{
      const result=await sb.auth.signUp({
        email,
        password,
        options:{data:{full_name:fullName}}
      });
      if(result.error){
        const message=result.error.message||'Account creation failed.';
        if(/already registered|already exists/i.test(message))showMessage('This email already has an account. Please use Sign In.');
        else if(/rate limit|too many requests/i.test(message))showMessage('Supabase signup limit reached. Wait a few minutes before trying again.');
        else showMessage(message);
        return;
      }
      if(result.data.session&&result.data.user){
        user=result.data.user;
        await saveProfile();
        await syncSavedItems();
        showMessage('Account created successfully. You are now signed in.','success');
        setTimeout(()=>navigate('#/'),700);
      }else{
        showMessage('The account was created, but Supabase is still asking for email confirmation. Turn off Confirm email in Supabase Authentication settings, then sign in.','success');
        setTab('login');
        $('login-email').value=email;
      }
    }catch(error){
      console.error('Sign up error:',error);
      showMessage('Could not connect to Supabase. Check your internet connection and try again.');
    }finally{
      button.disabled=false;button.textContent='Create Account';
    }
  }

  async function saveCart(items){
    if(!user)return {error:new Error('Please sign in to save your cart.')};
    const rows=(items||[]).filter(item=>Number(item.id)>0&&Number(item.qty)>=1)
      .map(item=>({user_id:user.id,product_id:Number(item.id),quantity:Math.min(10,Number(item.qty))}));
    const current=await sb.from('cart').select('product_id').eq('user_id',user.id);
    if(current.error)return current;
    if(rows.length){
      const saved=await sb.from('cart').upsert(rows,{onConflict:'user_id,product_id'});
      if(saved.error)return saved;
    }
    const keep=rows.map(row=>row.product_id);
    const remove=(current.data||[]).map(row=>row.product_id).filter(id=>!keep.includes(id));
    if(!keep.length)return await sb.from('cart').delete().eq('user_id',user.id);
    if(remove.length)return await sb.from('cart').delete().eq('user_id',user.id).in('product_id',remove);
    return {error:null};
  }

  async function saveWishlist(items){
    if(!user)return {error:new Error('Please sign in to save your wishlist.')};
    const cleared=await sb.from('wishlist').delete().eq('user_id',user.id);
    if(cleared.error)return cleared;
    if(items?.length){
      return await sb.from('wishlist').insert(items.map(id=>({user_id:user.id,product_id:Number(id)})));
    }
    return {error:null};
  }

  async function signOut(){
    const result=await sb.auth.signOut();
    if(result.error){showToast('Could not sign out: '+result.error.message);return;}
    user=null;render();navigate('#/');
  }

  sb.auth.onAuthStateChange((event,session)=>{
    user=session?.user||null;
    const button=$('auth-nav-button');
    if(button)button.textContent=user?'Account':'Login';
    if(user&&event==='SIGNED_IN'){
      Promise.resolve().then(async()=>{await saveProfile();await syncSavedItems();});
    }
    if(!user&&event==='SIGNED_OUT'&&location.hash.startsWith('#/auth'))render();
  });

  sb.auth.getSession().then(async result=>{
    user=result.data.session?.user||null;
    const button=$('auth-nav-button');
    if(button)button.textContent=user?'Account':'Login';
    if(user){await saveProfile();await syncSavedItems();}
    if(location.hash.startsWith('#/auth'))render();
  });

  document.addEventListener('submit',async event=>{
    if(event.target.id==='lg-contact-form'){
      event.preventDefault();
      if(!user){showToast('Please log in to send a message');navigate('#/auth');return;}
      const form=event.target;
      const data={
        user_id:user.id,
        full_name:form.elements.full_name.value.trim(),
        email:form.elements.email.value.trim(),
        message:form.elements.message.value.trim()
      };
      const saved=await sb.from('contact_messages').insert(data);
      if(saved.error){showToast('Message could not be saved: '+saved.error.message);return;}
      showToast('Message saved successfully');form.reset();
    }
    if(event.target.id==='lg-checkout-form'){
      event.preventDefault();
      if(!user){navigate('#/auth');return;}
      const items=window.cart||[];
      if(!items.length){showToast('Your cart is empty');return;}
      const cartResult=await saveCart(items);
      if(cartResult?.error){showToast('Cart could not be saved: '+cartResult.error.message);return;}
      const payment=$('checkout-payment').value;
      const result=await sb.rpc('place_order',{
        p_name:$('checkout-name').value.trim(),
        p_phone:$('checkout-phone').value.trim(),
        p_address:$('checkout-address').value.trim(),
        p_payment:payment
      });
      if(result.error){showToast('Order could not be placed: '+result.error.message);return;}
      window.cart=[];
      localStorage.setItem('lg_cart','[]');
      updateBadges();
      showToast('Order saved successfully. Order #'+result.data);
      setTimeout(()=>navigate('#/track'),700);
    }
  });

  window.LGAuth={
    renderAuth:render,
    setTab,
    signOut,
    getUser:()=>user,
    saveCart,
    saveWishlist
  };
  if(location.hash.startsWith('#/auth'))render();
})();