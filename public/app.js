const productsEl = document.getElementById('products');
const searchEl = document.getElementById('search');
const categoryEl = document.getElementById('category');
const messageEl = document.getElementById('message');
let allProducts = [];

function safeText(value='') {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function render() {
  const q = searchEl.value.toLowerCase().trim();
  const category = categoryEl.value;
  const filtered = allProducts.filter(p =>
    (p.name.toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q)) &&
    (!category || p.category === category)
  );
  productsEl.innerHTML = filtered.length ? filtered.map(p => `
    <article class="card">
      <img loading="lazy" src="${safeText(p.image_url || 'https://placehold.co/600x600?text=Product')}" alt="${safeText(p.name)}" onerror="this.src='https://placehold.co/600x600?text=Photo+Unavailable'">
      <div class="card-content">
        <span class="category-label">${safeText(p.category)}</span>
        <h3>${safeText(p.name)}</h3>
        ${p.description ? `<p class="description">${safeText(p.description)}</p>` : ''}
        <div class="price">₹${Number(p.price).toLocaleString('en-IN',{maximumFractionDigits:2})}</div>
        <a class="buy" href="${safeText(p.affiliate_url)}" target="_blank" rel="noopener noreferrer">Buy Now ↗</a>
      </div>
    </article>`).join('') : '<div class="empty">No products found. Try another search.</div>';
}
async function init() {
  try {
    messageEl.textContent = 'Loading products...';
    const [productRes, categoryRes] = await Promise.all([fetch('/api/products'),fetch('/api/categories')]);
    if (!productRes.ok) throw new Error('Product request failed');
    allProducts = await productRes.json();
    const categories = categoryRes.ok ? await categoryRes.json() : [];
    categoryEl.innerHTML = '<option value="">All categories</option>' + categories.map(c=>`<option value="${safeText(c)}">${safeText(c)}</option>`).join('');
    messageEl.textContent = allProducts.length ? '' : 'No products yet. Add your first product from Admin.';
    render();
  } catch(e) { messageEl.textContent = 'Could not connect to the server/database. Follow setup instructions in README.'; }
}
searchEl.addEventListener('input',render);
categoryEl.addEventListener('change',render);
init();
