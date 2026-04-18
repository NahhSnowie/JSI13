// Shop page functionality
document.addEventListener('DOMContentLoaded', function() {
    const productsContainer = document.getElementById('products');
    const categoryButtons = document.querySelectorAll('.category-btn');

    // Load products from admin (via Firebase) or use default products
    let products = loadProductsFromStorage();

    // Function to load products from localStorage (synced from admin via Firebase)
    function loadProductsFromStorage() {
        const adminProducts = JSON.parse(localStorage.getItem('adminProducts') || '[]');
        if (adminProducts.length > 0) {
            return adminProducts;
        }

        // Default products if no admin products exist
        return [
            {
                id: 1,
                name: 'Áo thun cotton cao cấp',
                price: 350000,
                category: 'men',
                icon: 'fas fa-tshirt',
                description: 'Áo thun cotton 100% thoáng mát, co giãn tốt'
            },
            {
                id: 2,
                name: 'Quần jean slim fit',
                price: 650000,
                category: 'men',
                icon: 'fas fa-user',
                description: 'Quần jean ôm body phong cách Hàn Quốc'
            },
            {
                id: 3,
                name: 'Áo sơ mi nam công sở',
                price: 450000,
                category: 'men',
                icon: 'fas fa-shirt',
                description: 'Áo sơ mi nam chất liệu cotton cao cấp'
            },
            {
                id: 4,
                name: 'Đầm maxi mùa hè',
                price: 450000,
                category: 'women',
                icon: 'fas fa-female',
                description: 'Đầm maxi nhẹ nhàng, thanh lịch cho ngày hè'
            },
            {
                id: 5,
                name: 'Áo khoác bomber',
                price: 750000,
                category: 'women',
                icon: 'fas fa-jacket',
                description: 'Áo khoác bomber chất liệu cao cấp, thời trang'
            },
            {
                id: 6,
                name: 'Váy công sở',
                price: 520000,
                category: 'women',
                icon: 'fas fa-dress',
                description: 'Váy công sở thanh lịch, chuyên nghiệp'
            },
            {
                id: 7,
                name: 'Set đồ bé trai',
                price: 280000,
                category: 'kids',
                icon: 'fas fa-child',
                description: 'Set áo quần bé trai dễ thương, chất liệu cotton'
            },
            {
                id: 8,
                name: 'Váy bé gái',
                price: 320000,
                category: 'kids',
                icon: 'fas fa-baby',
                description: 'Váy bé gái xinh xắn, màu sắc tươi sáng'
            },
            {
                id: 9,
                name: 'Túi xách nữ',
                price: 420000,
                category: 'accessories',
                icon: 'fas fa-shopping-bag',
                description: 'Túi xách nữ thời trang, tiện lợi'
            },
            {
                id: 10,
                name: 'Giày sneaker',
                price: 580000,
                category: 'accessories',
                icon: 'fas fa-shoe-prints',
                description: 'Giày sneaker thể thao, êm chân'
            },
            {
                id: 11,
                name: 'Nón bucket hat',
                price: 180000,
                category: 'accessories',
                icon: 'fas fa-hat-cowboy',
                description: 'Nón bucket hat phong cách trẻ trung'
            },
            {
                id: 12,
                name: 'Khăn quàng cổ',
                price: 150000,
                category: 'accessories',
                icon: 'fas fa-scarf',
                description: 'Khăn quàng cổ mùa đông ấm áp'
            }
        ];
    }

    // Get category from URL parameters
    function getCategoryFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('category') || 'all';
    }

    // Function to display products
    function displayProducts(category = 'all') {
        productsContainer.innerHTML = '';
        const filteredProducts = category === 'all' ? products : products.filter(p => p.category === category);

        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'col-lg-3 col-md-4 col-sm-6';
            productCard.innerHTML = `
                <div class="product-card">
                    <div class="product-image">
                        <i class="${product.icon} fa-3x text-muted"></i>
                    </div>
                    <div class="product-info">
                        <h6 class="product-title">${product.name}</h6>
                        <p class="text-muted small mb-2">${product.description}</p>
                        <div class="product-price mb-3">${product.price.toLocaleString('vi-VN')} VND</div>
                        <button class="btn-add-cart" onclick="addToCart(${product.id})">
                            <i class="fas fa-cart-plus"></i> Thêm vào giỏ
                        </button>
                    </div>
                </div>
            `;
            productsContainer.appendChild(productCard);
        });
    }

    // Category filter functionality
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const category = this.getAttribute('data-category');
            displayProducts(category);
            // Update URL without page reload
            const url = new URL(window.location);
            if (category === 'all') {
                url.searchParams.delete('category');
            } else {
                url.searchParams.set('category', category);
            }
            window.history.pushState({}, '', url);
        });
    });

    // Add to cart function
    window.addToCart = function(productId) {
        const product = products.find(p => p.id === productId);
        if (product) {
            // Simple cart storage in localStorage
            let cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const existingItem = cart.find(item => item.id === productId);

            if (existingItem) {
                if (existingItem.quantity >= existingItem.stock) {
                    alert('Không thể thêm sản phẩm này. Đã đạt số lượng tối đa trong kho.');
                    return;
                }
                existingItem.quantity += 1;
            } else {
                if ((product.stock || 0) <= 0) {
                    alert('Sản phẩm này hiện không có sẵn trong kho.');
                    return;
                }
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    icon: product.icon,
                    stock: product.stock || 0,
                    quantity: 1
                });
            }

            localStorage.setItem('cart', JSON.stringify(cart));
            alert(`Đã thêm ${product.name} vào giỏ hàng!`);
            updateCartCount();
        }
    };

    // Update cart count (you can add a cart count display)
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        // Update cart count in header if it exists
        const cartCountElement = document.getElementById('cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
    }

    // Initialize
    const initialCategory = getCategoryFromURL();
    displayProducts(initialCategory);

    // Set active category button
    categoryButtons.forEach(button => {
        if (button.getAttribute('data-category') === initialCategory) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
    });

    updateCartCount();

    // Listen for product updates from admin
    window.addEventListener('storage', function(e) {
        if (e.key === 'adminProducts') {
            products = loadProductsFromStorage();
            displayProducts(getCategoryFromURL());
        }
    });
});