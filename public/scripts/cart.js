/**
 * Nūra Intimates — Cart Manager
 * Client-side cart with localStorage persistence and WhatsApp ordering
 */

(function () {
    const STORAGE_KEY = 'nura_cart';
    const WHATSAPP_NUMBER = '212600000000';

    // ---- State ----
    let cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

    // ---- DOM References ----
    const cartToggle = document.getElementById('cart-toggle');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartClose = document.getElementById('cart-close');
    const cartItemsEl = document.getElementById('cart-items');
    const cartEmptyEl = document.getElementById('cart-empty');
    const cartFooter = document.getElementById('cart-footer');
    const cartCountEls = document.querySelectorAll('#cart-count');
    const cartTotalEl = document.getElementById('cart-total-amount');
    const whatsappBtn = document.getElementById('whatsapp-order');

    // ---- Cart Open / Close ----
    function openCart() {
        cartDrawer?.classList.add('open');
        cartOverlay?.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function closeCart() {
        cartDrawer?.classList.remove('open');
        cartOverlay?.classList.remove('show');
        document.body.style.overflow = '';
    }

    cartToggle?.addEventListener('click', openCart);
    cartClose?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);

    // ---- Cart Operations ----
    function saveCart() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        renderCart();
    }

    function addToCart(id, name, price, image, size, color) {
        const existing = cart.find(item => item.id === id && item.size === size && item.color === color);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id,
                name,
                price: Number(price),
                image,
                size: size || 'M',
                color: color || '',
                quantity: 1,
            });
        }
        saveCart();
        openCart();

        // Success animation on button
        const btn = document.querySelector(`[data-id="${id}"]`);
        if (btn) {
            const original = btn.textContent;
            btn.textContent = '✓ Added!';
            btn.style.background = '#4A9D6E';
            setTimeout(() => {
                btn.textContent = original;
                btn.style.background = '';
            }, 1200);
        }
    }

    function removeFromCart(index) {
        cart.splice(index, 1);
        saveCart();
    }

    function updateQuantity(index, delta) {
        cart[index].quantity += delta;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        saveCart();
    }

    function getTotal() {
        return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }

    function getItemCount() {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    // ---- Render ----
    function renderCart() {
        const count = getItemCount();
        const total = getTotal();

        // Update count badges
        cartCountEls.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });

        // Update total
        if (cartTotalEl) {
            cartTotalEl.textContent = `${total} MAD`;
        }

        // Show/hide footer and empty state
        if (cartFooter) cartFooter.style.display = count > 0 ? 'block' : 'none';
        if (cartEmptyEl) cartEmptyEl.style.display = count === 0 ? 'block' : 'none';

        // Render items
        if (!cartItemsEl) return;

        // Remove existing items (keep empty state)
        const existingItems = cartItemsEl.querySelectorAll('.cart-item');
        existingItems.forEach(el => el.remove());

        if (count === 0) return;

        cart.forEach((item, index) => {
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-details">Size: ${item.size}${item.color ? ' · Color: ' + item.color : ''}</div>
          <div class="cart-item-bottom">
            <div class="quantity-control">
              <button class="qty-minus" data-index="${index}" aria-label="Decrease quantity">−</button>
              <span>${item.quantity}</span>
              <button class="qty-plus" data-index="${index}" aria-label="Increase quantity">+</button>
            </div>
            <span class="cart-item-price">${item.price * item.quantity} MAD</span>
          </div>
          <span class="cart-item-remove" data-index="${index}">Remove</span>
        </div>
      `;

            // Insert before empty state
            cartItemsEl.insertBefore(itemEl, cartEmptyEl);
        });

        // Event listeners for quantity controls and remove
        cartItemsEl.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.index), -1));
        });
        cartItemsEl.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.index), 1));
        });
        cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.index)));
        });
    }

    // ---- WhatsApp Order ----
    function generateWhatsAppOrder() {
        if (cart.length === 0) return;

        let message = '🛍️ *New Order from Nūra Intimates*\n\n';
        cart.forEach((item, i) => {
            message += `${i + 1}. *${item.name}*\n`;
            message += `   Size: ${item.size}`;
            if (item.color) message += ` | Color: ${item.color}`;
            message += `\n   Qty: ${item.quantity} × ${item.price} MAD = ${item.quantity * item.price} MAD\n\n`;
        });
        message += `━━━━━━━━━━━━━━━\n`;
        message += `*Total: ${getTotal()} MAD*\n\n`;
        message += `Please confirm my order. Thank you! 🌸`;

        const encoded = encodeURIComponent(message);
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, '_blank');
    }

    whatsappBtn?.addEventListener('click', generateWhatsAppOrder);

    // ---- Quick Add Buttons (on product cards) ----
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-quick');
        if (btn) {
            e.preventDefault();
            addToCart(
                btn.dataset.id,
                btn.dataset.name,
                btn.dataset.price,
                btn.dataset.image
            );
        }
    });

    // ---- Detail Page Add to Cart ----
    const detailAddBtn = document.getElementById('detail-add-to-cart');
    if (detailAddBtn) {
        detailAddBtn.addEventListener('click', () => {
            const selectedSize = document.querySelector('.size-btn.selected')?.textContent || 'M';
            const selectedColor = document.querySelector('.color-btn.selected')?.textContent || '';
            addToCart(
                detailAddBtn.dataset.id,
                detailAddBtn.dataset.name,
                detailAddBtn.dataset.price,
                detailAddBtn.dataset.image,
                selectedSize,
                selectedColor
            );
        });
    }

    // ---- Initialize ----
    renderCart();

    // Expose addToCart globally for inline usage
    window.NuraCart = { addToCart, openCart, closeCart };
})();
