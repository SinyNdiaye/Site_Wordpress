// Système de panier fonctionnel pour la boutique
class ShopCart {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('shopCart') || '[]');
        this.updateCartDisplay();
        this.bindEvents();
    }
    
    // Ajouter un produit au panier
    addToCart(productId, productName, productPrice, productImage) {
        const existingItem = this.items.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({
                id: productId,
                name: productName,
                price: parseFloat(productPrice.replace('€', '').replace(',', '.')),
                image: productImage,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartDisplay();
        this.showCartMessage(productName + ' ajouté au panier !');
    }
    
    // Supprimer un produit du panier
    removeFromCart(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartDisplay();
    }
    
    // Mettre à jour la quantité
    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = Math.max(0, newQuantity);
            if (item.quantity === 0) {
                this.removeFromCart(productId);
                return;
            }
        }
        this.saveCart();
        this.updateCartDisplay();
    }
    
    // Sauvegarder le panier
    saveCart() {
        localStorage.setItem('shopCart', JSON.stringify(this.items));
    }
    
    // Calculer le total
    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }
    
    // Obtenir le nombre total d'articles
    getTotalItems() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }
    
    // Mettre à jour l'affichage du panier
    updateCartDisplay() {
        const cartCountElements = document.querySelectorAll('.cart-count, .header-cart-count');
        const totalItems = this.getTotalItems();
        
        cartCountElements.forEach(element => {
            element.textContent = totalItems;
            element.style.display = totalItems > 0 ? 'inline' : 'none';
        });
        
        // Mise à jour du mini-panier si présent
        this.updateMiniCart();
    }
    
    // Mettre à jour le mini-panier
    updateMiniCart() {
        const miniCartContent = document.querySelector('.mini-cart-content');
        if (!miniCartContent) return;
        
        if (this.items.length === 0) {
            miniCartContent.innerHTML = '<p>Votre panier est vide.</p>';
            return;
        }
        
        let html = '<div class="cart-items">';
        this.items.forEach(item => {
            html += `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" width="50">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <div class="item-controls">
                            <button onclick="shopCart.updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="shopCart.updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                        </div>
                        <div class="item-price">${(item.price * item.quantity).toFixed(2)}€</div>
                    </div>
                    <button class="remove-item" onclick="shopCart.removeFromCart('${item.id}')">×</button>
                </div>
            `;
        });
        html += '</div>';
        html += `
            <div class="cart-total">
                <strong>Total: ${this.getTotal().toFixed(2)}€</strong>
            </div>
            <div class="cart-actions">
                <button onclick="shopCart.goToCart()" class="btn-primary">Voir le panier</button>
                <button onclick="shopCart.checkout()" class="btn-secondary">Commander</button>
            </div>
        `;
        
        miniCartContent.innerHTML = html;
    }
    
    // Afficher un message de confirmation
    showCartMessage(message) {
        // Créer ou réutiliser l'élément de message
        let messageElement = document.querySelector('.cart-message');
        if (!messageElement) {
            messageElement = document.createElement('div');
            messageElement.className = 'cart-message';
            messageElement.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #375944;
                color: white;
                padding: 15px 20px;
                border-radius: 5px;
                z-index: 10000;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                transition: all 0.3s ease;
            `;
            document.body.appendChild(messageElement);
        }
        
        messageElement.textContent = message;
        messageElement.style.display = 'block';
        messageElement.style.opacity = '1';
        
        // Masquer après 3 secondes
        setTimeout(() => {
            messageElement.style.opacity = '0';
            setTimeout(() => {
                messageElement.style.display = 'none';
            }, 300);
        }, 3000);
    }
    
    // Lier les événements
    bindEvents() {
        // Remplacer tous les liens "Ajouter au panier" par des boutons fonctionnels
        document.addEventListener('DOMContentLoaded', () => {
            const addToCartButtons = document.querySelectorAll('.add_to_cart_button');
            
            addToCartButtons.forEach(button => {
                // Extraire les informations du produit
                const productContainer = button.closest('.product-item, .product, li');
                if (!productContainer) return;
                
                const productId = button.dataset.product_id || Math.random().toString(36).substr(2, 9);
                const productName = productContainer.querySelector('.woocommerce-loop-product__title, .product-title, h3')?.textContent?.trim() || 'Produit';
                const productPrice = productContainer.querySelector('.price .amount, .price')?.textContent?.trim() || '0€';
                const productImage = productContainer.querySelector('img')?.src || '';
                
                // Remplacer le comportement par défaut
                button.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.addToCart(productId, productName, productPrice, productImage);
                });
            });
            
            // Ajouter un mini-panier dans le header s'il n'existe pas
            this.createMiniCart();
        });
    }
    
    // Créer le mini-panier dans le header
    createMiniCart() {
        const cartButton = document.querySelector('.header-cart-button');
        if (!cartButton) return;
        
        // Ajouter le compteur au bouton panier existant
        if (!cartButton.querySelector('.cart-count')) {
            const countElement = document.createElement('span');
            countElement.className = 'cart-count header-cart-count';
            countElement.style.cssText = `
                position: absolute;
                top: -5px;
                right: -5px;
                background: #375944;
                color: white;
                border-radius: 50%;
                width: 20px;
                height: 20px;
                font-size: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
            `;
            cartButton.style.position = 'relative';
            cartButton.appendChild(countElement);
        }
        
        // Créer le mini-panier déroulant
        if (!document.querySelector('.mini-cart-dropdown')) {
            const miniCart = document.createElement('div');
            miniCart.className = 'mini-cart-dropdown';
            miniCart.style.cssText = `
                position: absolute;
                top: 100%;
                right: 0;
                background: white;
                border: 1px solid #ddd;
                border-radius: 5px;
                width: 350px;
                max-height: 400px;
                overflow-y: auto;
                box-shadow: 0 4px 15px rgba(0,0,0,0.1);
                z-index: 1000;
                display: none;
                padding: 20px;
            `;
            
            miniCart.innerHTML = '<div class="mini-cart-content"></div>';
            
            const cartContainer = cartButton.parentNode;
            cartContainer.style.position = 'relative';
            cartContainer.appendChild(miniCart);
            
            // Toggle du mini-panier
            cartButton.addEventListener('click', (e) => {
                e.preventDefault();
                const isVisible = miniCart.style.display === 'block';
                miniCart.style.display = isVisible ? 'none' : 'block';
                if (!isVisible) {
                    this.updateMiniCart();
                }
            });
            
            // Fermer en cliquant à l'extérieur
            document.addEventListener('click', (e) => {
                if (!cartContainer.contains(e.target)) {
                    miniCart.style.display = 'none';
                }
            });
        }
    }
    
    // Aller à la page panier
    goToCart() {
        window.location.href = '../cart/';
    }
    
    // Processus de commande
    checkout() {
        if (this.items.length === 0) {
            alert('Votre panier est vide !');
            return;
        }
        
        alert('Redirection vers le processus de commande...\nTotal: ' + this.getTotal().toFixed(2) + '€');
        // Ici vous pouvez rediriger vers une page de checkout réelle
        // window.location.href = '../checkout/';
    }
    
    // Vider le panier
    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartDisplay();
    }
}

// Système de filtrage des produits
class ProductFilter {
    constructor() {
        this.currentCategory = 'all';
        this.bindEvents();
    }
    
    bindEvents() {
        document.addEventListener('DOMContentLoaded', () => {
            // Créer les boutons de filtre s'ils n'existent pas
            this.createFilterButtons();
            
            // Lier les événements de navigation existants
            const menuLinks = document.querySelectorAll('a[href*="earrings"], a[href*="necklace"], a[href*="rings"]');
            menuLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    const href = link.getAttribute('href').toLowerCase();
                    if (href.includes('earrings')) {
                        this.filterProducts('earrings');
                    } else if (href.includes('necklace')) {
                        this.filterProducts('necklaces');
                    } else if (href.includes('rings')) {
                        this.filterProducts('rings');
                    }
                });
            });
        });
    }
    
    createFilterButtons() {
        const productSection = document.querySelector('.products, .woocommerce-loop-product');
        if (!productSection) return;
        
        // Chercher un conteneur parent approprié
        let container = productSection.closest('.site-main, .content-area, main') || productSection.parentNode;
        
        const filterContainer = document.createElement('div');
        filterContainer.className = 'product-filters';
        filterContainer.style.cssText = `
            text-align: center;
            margin: 30px 0;
            padding: 20px;
            background: #f9f9f9;
            border-radius: 10px;
        `;
        
        const filters = [
            { key: 'all', label: 'Tous les produits' },
            { key: 'earrings', label: 'Boucles d\'oreilles' },
            { key: 'necklaces', label: 'Colliers' },
            { key: 'rings', label: 'Bagues' }
        ];
        
        filters.forEach(filter => {
            const button = document.createElement('button');
            button.className = 'filter-btn';
            button.textContent = filter.label;
            button.style.cssText = `
                margin: 0 10px;
                padding: 10px 20px;
                border: 2px solid #375944;
                background: white;
                color: #375944;
                border-radius: 25px;
                cursor: pointer;
                font-weight: bold;
                transition: all 0.3s ease;
            `;
            
            if (filter.key === this.currentCategory) {
                button.style.background = '#375944';
                button.style.color = 'white';
            }
            
            button.addEventListener('click', () => this.filterProducts(filter.key));
            button.addEventListener('mouseover', () => {
                if (filter.key !== this.currentCategory) {
                    button.style.background = '#557662';
                    button.style.color = 'white';
                }
            });
            button.addEventListener('mouseout', () => {
                if (filter.key !== this.currentCategory) {
                    button.style.background = 'white';
                    button.style.color = '#375944';
                }
            });
            
            filterContainer.appendChild(button);
        });
        
        // Insérer avant la liste des produits
        container.insertBefore(filterContainer, productSection);
    }
    
    filterProducts(category) {
        this.currentCategory = category;
        
        // Mettre à jour les boutons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.style.background = 'white';
            btn.style.color = '#375944';
        });
        
        const activeBtn = document.querySelector(`.filter-btn:nth-child(${this.getCategoryIndex(category) + 1})`);
        if (activeBtn) {
            activeBtn.style.background = '#375944';
            activeBtn.style.color = 'white';
        }
        
        // Filtrer les produits
        const products = document.querySelectorAll('.product-item, .product, li.product');
        products.forEach(product => {
            const productName = product.querySelector('.woocommerce-loop-product__title, .product-title, h3')?.textContent?.toLowerCase() || '';
            let shouldShow = category === 'all';
            
            if (!shouldShow) {
                // Logique de filtrage basée sur le nom du produit et les images
                switch(category) {
                    case 'earrings':
                        shouldShow = productName.includes('earring') || 
                                    productName.includes('boucle') || 
                                    product.querySelector('img[alt*="earring"]') ||
                                    product.querySelector('img[src*="earring"]');
                        break;
                    case 'necklaces':
                        shouldShow = productName.includes('necklace') || 
                                    productName.includes('collier') || 
                                    productName.includes('chain') ||
                                    product.querySelector('img[alt*="necklace"]') ||
                                    product.querySelector('img[src*="necklace"]');
                        break;
                    case 'rings':
                        shouldShow = productName.includes('ring') || 
                                    productName.includes('bague') || 
                                    productName.includes('band') ||
                                    product.querySelector('img[alt*="ring"]') ||
                                    product.querySelector('img[src*="ring"]');
                        break;
                }
            }
            
            product.style.display = shouldShow ? '' : 'none';
            
            // Animation d'apparition
            if (shouldShow) {
                product.style.opacity = '0';
                product.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    product.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                    product.style.opacity = '1';
                    product.style.transform = 'translateY(0)';
                }, 100);
            }
        });
    }
    
    getCategoryIndex(category) {
        const categories = ['all', 'earrings', 'necklaces', 'rings'];
        return categories.indexOf(category);
    }
}

// Initialiser les systèmes quand le DOM est chargé
let shopCart, productFilter;

document.addEventListener('DOMContentLoaded', () => {
    shopCart = new ShopCart();
    productFilter = new ProductFilter();
});

// Rendre shopCart disponible globalement
window.shopCart = shopCart;