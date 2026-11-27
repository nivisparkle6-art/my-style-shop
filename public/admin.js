const form=document.getElementById('productForm'), statusEl=document.getElementById('status'), listEl=document.getElementById('list');
function key(){return document.getElementById('key').value.trim()}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function loadList(){
 try{const r=await fetch('/api/products');const products=await r.json();listEl.innerHTML=products.length?products.map(p=>`<div class="item"><div><strong>${esc(p.name)}</strong><br>₹${Number(p.price).toLocaleString('en-IN')} • ${esc(p.category)}</div><button data-id="${p.id}" class="delete">Remove</button></div>`).join(''):'No products in shop yet.'}
 catch{listEl.textContent='Unable to load products.'}
}
form.addEventListener('submit',async e=>{
 e.preventDefault();statusEl.textContent='Saving...';
 const data=Object.fromEntries(new FormData(form).entries());
 if(!data.category)data.category='Other';
 try{const r=await fetch('/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json','x-admin-key':key()},body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||'Error');
 statusEl.textContent='Product added!';form.reset();await loadList();
 }catch(err){statusEl.textContent=err.message}
});
listEl.addEventListener('click',async e=>{
 if(!e.target.classList.contains('delete'))return;
 if(!confirm('Remove this product from your shop?'))return;
 try{const r=await fetch('/api/admin/products/'+e.target.dataset.id,{method:'DELETE',headers:{'x-admin-key':key()}});const out=await r.json();if(!r.ok)throw new Error(out.error);await loadList();statusEl.textContent=out.message}
 catch(err){statusEl.textContent=err.message}
});
loadList();
