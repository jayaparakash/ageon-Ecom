/* ==========================================================================
   AEGON — Single product page (singlepage.html)
   Reads ?id= from the URL, fetches that product from the Express API,
   and populates the page. Quantity stepper feeds Add to Cart.
   ========================================================================== */

(function () {
  const titleEl = document.getElementById('pdp-title');
  if (!titleEl) return; // not on the product detail page

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));

  let qty = 1;
  const qtyValueEl = document.getElementById('pdp-qty-value');
  const qtyDecBtn = document.getElementById('pdp-qty-dec');
  const qtyIncBtn = document.getElementById('pdp-qty-inc');

  function money(v) {
    return `$${v.toFixed(2)}`;
  }

  function renderProduct(p) {
    document.title = `${p.name} | AEGON`;
    titleEl.textContent = p.name;

    document.getElementById('pdp-category').textContent = p.categoryLabel;
    const catLink = document.getElementById('pdp-category-link');
    catLink.textContent = p.categoryLabel;
    catLink.href = `products.html#${p.category}`;
    document.getElementById('pdp-breadcrumb-name').textContent = p.name;

    document.getElementById('pdp-rating').textContent = p.rating;
    document.getElementById('pdp-reviews').textContent = `(${p.reviewCount} reviews)`;

    document.getElementById('pdp-price').textContent = money(p.price);
    document.getElementById('pdp-old-price').textContent = money(p.oldPrice);
    document.getElementById('pdp-badge').textContent = `Save ${p.discountPct}%`;

    document.getElementById('pdp-description').textContent = p.description;
    document.getElementById('pdp-long-description').textContent = p.longDescription;
    document.getElementById('pdp-delivery').textContent = `${p.deliveryMins}–${p.deliveryMins + 5} mins`;

    document.getElementById('pdp-features').innerHTML = p.features
      .map((f) => `<li><svg class="icon" aria-hidden="true"><use href="#icon-check"></use></svg>${f}</li>`)
      .join('');

    // Real product photo when we have one; otherwise the gradient + icon
    // placeholder tile (set up already in the HTML) stays visible.
    const iconFront = document.getElementById('pdp-icon-front');
    const iconBack = document.getElementById('pdp-icon-back');
    const photoFront = document.getElementById('pdp-photo-front');
    const photoBack = document.getElementById('pdp-photo-back');

    if (p.frontImage) {
      photoFront.src = p.frontImage;
      photoFront.alt = p.name;
      photoFront.style.display = 'block';
      iconFront.style.display = 'none';
      document.getElementById('pdp-media-front').style.background = 'var(--bg-muted)';
    } else {
      photoFront.style.display = 'none';
      iconFront.style.display = '';
      iconFront.innerHTML = `<use href="#${p.icon}"></use>`;
      document.getElementById('pdp-media-front').style.background = 'var(--gradient-primary)';
    }

    if (p.backImage) {
      photoBack.src = p.backImage;
      photoBack.alt = `${p.name} — alternate view`;
      photoBack.style.display = 'block';
      iconBack.style.display = 'none';
      document.getElementById('pdp-media-back').style.background = 'var(--bg-muted)';
    } else {
      photoBack.style.display = 'none';
      iconBack.style.display = '';
      iconBack.innerHTML = `<use href="#${p.backIcon}"></use>`;
      document.getElementById('pdp-media-back').style.background = `var(--gradient-${p.backGradient})`;
    }

    const wishlistToggle = document.getElementById('pdp-wishlist-toggle');
    wishlistToggle.checked = AegonStorage.isWishlisted(p.id);
    wishlistToggle.addEventListener('change', () => AegonStorage.toggleWishlist(p.id));

    const addBtn = document.getElementById('pdp-add-cart');
    const buyBtn = document.getElementById('pdp-buy-now');
    addBtn.addEventListener('click', () => {
      AegonStorage.addToCart(p.id, qty);
      const original = addBtn.innerHTML;
      addBtn.innerHTML = `<svg class="icon" style="width:18px; height:18px;" aria-hidden="true"><use href="#icon-check"></use></svg> Added to Cart`;
      setTimeout(() => (addBtn.innerHTML = original), 1400);
    });
    buyBtn.addEventListener('click', () => {
      AegonStorage.addToCart(p.id, qty);
      window.location.href = 'cart.html';
    });
  }

  qtyDecBtn.addEventListener('click', () => {
    qty = Math.max(1, qty - 1);
    qtyValueEl.textContent = String(qty);
  });
  qtyIncBtn.addEventListener('click', () => {
    qty += 1;
    qtyValueEl.textContent = String(qty);
  });

  async function load() {
    if (!id) {
      titleEl.textContent = 'Product not found';
      document.getElementById('pdp-description').textContent = 'No product id was given in the URL.';
      return;
    }
    try {
      // The deployed API has no /products/:id route, so fetch the full
      // catalog and find() the one we want client-side — works the same
      // way against the local dev API too.
      const res = await fetch(`${AEGON_API_BASE}/products?limit=100`);
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const data = await res.json();
      const product = data.products.find((p) => p.id === id);
      if (!product) throw new Error(`No product with id ${id}`);
      renderProduct(product);
    } catch (err) {
      titleEl.textContent = 'Product not found';
      document.getElementById('pdp-description').textContent =
        `Couldn't load this product. ${err.message}`;
    }
  }

  load();
})();
