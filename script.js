// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}));

// Cart Functionality
let cartCount = 0;
const cartCountElement = document.querySelector('.cart-count');
const wishlistCountElement = document.querySelector('.wishlist-count');

// Add to cart functionality
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('add-to-cart')) {
        cartCount++;
        cartCountElement.textContent = cartCount;
        
        // Add animation effect
        e.target.style.transform = 'scale(0.95)';
        setTimeout(() => {
            e.target.style.transform = 'scale(1)';
        }, 150);
        
        // Show notification
        showNotification('Product added to cart!');
    }
});

// Wishlist functionality
document.addEventListener('click', function(e) {
    if (e.target.closest('.wishlist')) {
        const wishlistBtn = e.target.closest('.wishlist');
        const icon = wishlistBtn.querySelector('i');

        const adding = icon.classList.contains('far');
        if (adding) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            icon.style.color = '#ff6b6b';
            wishlistBtn.classList.add('active');
            wishlistBtn.style.animation = 'wishlistPulse 350ms ease';
            setTimeout(() => wishlistBtn.style.animation = '', 350);
            createWishlistBurst(wishlistBtn);
            flyToWishlist(wishlistBtn, true);
            addToWishlistFromCard(wishlistBtn.closest('.product-card'));
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            icon.style.color = '';
            wishlistBtn.classList.remove('active');
            flyToWishlist(wishlistBtn, false);
            removeFromWishlistByCard(wishlistBtn.closest('.product-card'));
        }
        updateWishlistCount();
        syncWishlistButtons();
    }
});

function createWishlistBurst(buttonEl) {
    const burst = document.createElement('div');
    burst.className = 'wishlist-burst';
    const numParticles = 12;
    const radius = 36; // how far particles travel

    for (let i = 0; i < numParticles; i++) {
        const particle = document.createElement('div');
        const isHeart = i % 4 === 0; // some small hearts mixed in
        particle.className = 'particle' + (isHeart ? ' heart' : '');

        const angle = (Math.PI * 2 * i) / numParticles + (Math.random() * 0.6 - 0.3);
        const distance = radius * (0.7 + Math.random() * 0.6);
        const dx = Math.cos(angle) * distance + 'px';
        const dy = Math.sin(angle) * distance + 'px';
        particle.style.setProperty('--dx', dx);
        particle.style.setProperty('--dy', dy);

        particle.style.animationDelay = (Math.random() * 80) + 'ms';
        burst.appendChild(particle);
    }

    buttonEl.appendChild(burst);

    // Clean up after animation
    setTimeout(() => {
        burst.remove();
    }, 900);
}

function getWishlistIconRect() {
    const wishlistNav = document.querySelector('.wishlist-count')?.parentElement;
    if (!wishlistNav) return null;
    return wishlistNav.getBoundingClientRect();
}

function flyToWishlist(sourceBtn, adding = true) {
    const iconRect = getWishlistIconRect();
    if (!iconRect) return;

    const srcRect = sourceBtn.getBoundingClientRect();
    const heart = document.createElement('div');
    heart.className = 'flying-heart';
    heart.innerHTML = '<i class="fas fa-heart"></i>';
    document.body.appendChild(heart);

    const startX = srcRect.left + srcRect.width / 2;
    const startY = srcRect.top + srcRect.height / 2;
    const endX = iconRect.left + iconRect.width / 2;
    const endY = iconRect.top + iconRect.height / 2;

    heart.style.left = startX + 'px';
    heart.style.top = startY + 'px';
    heart.style.opacity = '1';

    requestAnimationFrame(() => {
        const scale = adding ? 0.6 : 1.2;
        heart.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(${scale})`;
        heart.style.opacity = '0.1';
    });

    setTimeout(() => {
        heart.remove();
        showWishlistToast(adding ? 'Added' : 'Removed', adding ? 'success' : 'removed');
    }, 700);
}

function showWishlistToast(text, type) {
    const wishlistNav = document.querySelector('.wishlist-count')?.parentElement;
    if (!wishlistNav) return;
    const rect = wishlistNav.getBoundingClientRect();
    const toast = document.createElement('div');
    toast.className = 'wishlist-toast ' + (type || 'success');
    toast.textContent = text;
    document.body.appendChild(toast);
    toast.style.left = rect.left + rect.width / 2 + 'px';
    toast.style.top = rect.bottom + 8 + 'px';
    toast.style.transform = 'translate(-50%, -6px)';

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translate(-50%, 0)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translate(-50%, -6px)';
        setTimeout(() => toast.remove(), 250);
    }, 1400);
}

// Notification function
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 2000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Product Filtering and Search (for products page)
if (window.location.pathname.includes('products.html')) {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const priceFilter = document.getElementById('priceFilter');
    const sortFilter = document.getElementById('sortFilter');
    const productsGrid = document.getElementById('productsGrid');
    const products = Array.from(productsGrid.children);

    function filterProducts() {
        const searchTerm = searchInput.value.toLowerCase();
        const categoryValue = categoryFilter.value;
        const priceValue = priceFilter.value;

        products.forEach(product => {
            const title = product.querySelector('h3').textContent.toLowerCase();
            const description = product.querySelector('.description').textContent.toLowerCase();
            const category = product.dataset.category;
            const price = parseFloat(product.dataset.price);

            let showProduct = true;

            // Search filter
            if (searchTerm && !title.includes(searchTerm) && !description.includes(searchTerm)) {
                showProduct = false;
            }

            // Category filter
            if (categoryValue && category !== categoryValue) {
                showProduct = false;
            }

            // Price filter
            if (priceValue) {
                const [min, max] = priceValue.split('-').map(p => p === '+' ? Infinity : parseFloat(p));
                if (price < min || (max !== Infinity && price > max)) {
                    showProduct = false;
                }
            }

            product.style.display = showProduct ? 'block' : 'none';
        });

        // Sort products
        sortProducts();
    }

    function sortProducts() {
        const sortValue = sortFilter.value;
        const visibleProducts = products.filter(product => product.style.display !== 'none');

        visibleProducts.sort((a, b) => {
            const titleA = a.querySelector('h3').textContent;
            const titleB = b.querySelector('h3').textContent;
            const priceA = parseFloat(a.dataset.price);
            const priceB = parseFloat(b.dataset.price);

            switch (sortValue) {
                case 'name':
                    return titleA.localeCompare(titleB);
                case 'price-low':
                    return priceA - priceB;
                case 'price-high':
                    return priceB - priceA;
                default:
                    return 0;
            }
        });

        // Reorder products in the grid
        visibleProducts.forEach(product => {
            productsGrid.appendChild(product);
        });
    }

    // Event listeners for filtering
    searchInput.addEventListener('input', filterProducts);
    categoryFilter.addEventListener('change', filterProducts);
    priceFilter.addEventListener('change', filterProducts);
    sortFilter.addEventListener('change', filterProducts);
}

// Contact Form Handling
if (window.location.pathname.includes('contact.html')) {
    const contactForm = document.getElementById('contactForm');
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Simple validation
        if (!data.name || !data.email || !data.subject || !data.message) {
            showNotification('Please fill in all required fields!');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            showNotification('Please enter a valid email address!');
            return;
        }
        
        // Simulate form submission
        showNotification('Thank you! Your message has been sent successfully.');
        contactForm.reset();
    });
}

// Newsletter Form Handling
const newsletterForms = document.querySelectorAll('.newsletter-form');
newsletterForms.forEach(form => {
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = form.querySelector('input[type="email"]').value;
        
        if (!email) {
            showNotification('Please enter your email address!');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Please enter a valid email address!');
            return;
        }
        
        showNotification('Thank you for subscribing to our newsletter!');
        form.reset();
    });
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation to images
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.style.transition = 'opacity 0.3s ease';

        // If the image has already loaded (from cache or fast load), show it immediately
        if (img.complete && img.naturalWidth > 0) {
            img.style.opacity = '1';
        } else {
            // Otherwise, fade in when load event fires
            img.style.opacity = '0';
            img.addEventListener('load', function() {
                this.style.opacity = '1';
            });
            img.addEventListener('error', function() {
                // Ensure a broken image doesn't stay invisible
                this.style.opacity = '1';
            });
        }
    });
});

// Add scroll effect to navbar
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    const base = 'rgba(30, 30, 30,';
    const opacity = Math.min(0.85, 0.35 + (window.scrollY / 400));
    navbar.style.background = base + opacity + ')';
    navbar.style.backdropFilter = 'blur(8px)';
});

// Add hover effects to category cards
document.addEventListener('DOMContentLoaded', function() {
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Add counter animation for cart
function animateCounter(target) {
    const start = 0;
    const increment = target / 20;
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        cartCountElement.textContent = Math.floor(current);
    }, 50);
}

// Initialize page-specific functionality
document.addEventListener('DOMContentLoaded', function() {
    // Add any page-specific initialization here
    
    // Example: Add lazy loading for images
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
    // Initialize wishlist
    updateWishlistCount();
    if (window.location.pathname.includes('wishlist.html')) {
        renderWishlistPage();
    }
    // Sync wishlist button states on product cards
    syncWishlistButtons();
}); 

// Wishlist storage helpers
const WISHLIST_KEY = 'xstore:wishlist';

function readWishlist() {
    try {
        return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function writeWishlist(items) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
}

function updateWishlistCount() {
    if (!wishlistCountElement) return;
    const count = readWishlist().length;
    wishlistCountElement.textContent = count;
}

function isInWishlistKey(key) {
    return readWishlist().some(i => i.key === key);
}

function productDataFromCard(card) {
    if (!card) return null;
    const title = card.querySelector('h3')?.textContent?.trim();
    const priceText = card.querySelector('.price')?.textContent?.replace(/[^0-9.]/g, '') || '0';
    const price = parseFloat(priceText || '0');
    const img = card.querySelector('img')?.getAttribute('src');
    const category = card.getAttribute('data-category') || '';
    const key = `${title}__${price}`; // simple unique key for demo
    return { key, title, price, img, category };
}

function addToWishlistFromCard(card) {
    const data = productDataFromCard(card);
    if (!data) return;
    const items = readWishlist();
    if (!items.find(i => i.key === data.key)) {
        items.push(data);
        writeWishlist(items);
    }
}

function removeFromWishlistByCard(card) {
    const data = productDataFromCard(card);
    if (!data) return;
    let items = readWishlist();
    items = items.filter(i => i.key !== data.key);
    writeWishlist(items);
}

function syncWishlistButtons() {
    const cards = document.querySelectorAll('.product-card');
    const items = readWishlist();
    cards.forEach(card => {
        const btn = card.querySelector('.wishlist');
        if (!btn) return;
        const icon = btn.querySelector('i');
        const data = productDataFromCard(card);
        const inList = data ? items.some(i => i.key === data.key) : false;
        if (inList) {
            btn.classList.add('active');
            if (icon) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                icon.style.color = '#ff6b6b';
            }
        } else {
            btn.classList.remove('active');
            if (icon) {
                icon.classList.remove('fas');
                icon.classList.add('far');
                icon.style.color = '';
            }
        }
    });
}

function renderWishlistPage() {
    const grid = document.getElementById('wishlistGrid');
    const empty = document.getElementById('wishlistEmpty');
    if (!grid) return;

    const items = readWishlist();
    grid.innerHTML = '';

    if (items.length === 0) {
        empty.style.display = 'block';
        return;
    }
    empty.style.display = 'none';

    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${item.img}" alt="${item.title}">
            <h3>${item.title}</h3>
            <p class="price">$${item.price.toFixed(2)}</p>
            <div class="wishlist-actions">
                <button class="add-to-cart">Add to Cart</button>
                <button class="remove-btn" data-key="${item.key}">Remove</button>
            </div>
        `;
        grid.appendChild(card);
    });

    grid.addEventListener('click', function(e) {
        if (e.target.matches('.remove-btn')) {
            const key = e.target.getAttribute('data-key');
            const items = readWishlist().filter(i => i.key !== key);
            writeWishlist(items);
            updateWishlistCount();
            renderWishlistPage();
        }
    });
}