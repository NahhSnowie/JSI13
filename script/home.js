// Home page functionality with Firebase Auth
document.addEventListener('DOMContentLoaded', async function() {
    const featuredProductsContainer = document.getElementById('featured-products');
    const cartCountElement = document.getElementById('cart-count');

    // Wait for Firebase to initialize
    await waitForFirebaseAuth();

    // Authentication state management
    window.onAuthStateChanged(window.firebaseAuth, (user) => {
        updateAuthUI(user);
    });

    // Logout functionality
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
        try {
            await window.signOut(window.firebaseAuth);
            alert('Đăng xuất thành công!');
            window.location.reload();
        } catch (error) {
            console.error('Logout error:', error);
            alert('Có lỗi xảy ra khi đăng xuất.');
        }
    });

    // Fetch random 8 products from Firestore and show
    async function loadFeaturedProducts() {
        featuredProductsContainer.innerHTML = '<p>Đang tải sản phẩm...</p>';

        if (!window.db || !window.collection || !window.getDocs) {
            featuredProductsContainer.innerHTML = '<p class="text-danger">Firebase chưa kết nối. Vui lòng thử lại.</p>';
            return;
        }

        try {
            const querySnapshot = await window.getDocs(window.collection(window.db, 'products'));
            if (querySnapshot.empty) {
                featuredProductsContainer.innerHTML = '<p class="empty">Chưa có sản phẩm nào.</p>';
                return;
            }

            const products = [];
            querySnapshot.forEach(doc => {
                products.push({ id: doc.id, ...doc.data() });
            });

            // Randomize and pick up to 8
            const randomProducts = shuffleArray(products).slice(0, 8);

            featuredProductsContainer.innerHTML = '';
            randomProducts.forEach(product => renderFeaturedProduct(product));
        } catch (error) {
            console.error('Error loading featured products from Firebase:', error);
            featuredProductsContainer.innerHTML = '<p class="text-danger">Không tải được sản phẩm. Vui lòng kiểm tra console.</p>';
        }
    }

    function renderFeaturedProduct(product) {
        const productCard = document.createElement('div');
        productCard.className = 'product-card-wrapper';
        productCard.innerHTML = `
            <div class="product-card">
                <div class="product-image">
                    ${product.imageUrl ? `<img src="${product.imageUrl}" alt="${product.name}" style="width:100%;height:180px;object-fit:cover;border-radius:8px;" />` : `<i class="${product.icon || 'fas fa-tshirt'}"></i>`}
                </div>
                <div class="product-info">
                    <h5 class="product-title">${product.name}</h5>
                    <p class="text-muted small">${product.description || ''}</p>
                    <div class="product-price">${Number(product.price || 0).toLocaleString('vi-VN')} VND</div>
                    <button class="btn btn-add-to-cart" onclick="addToCart('${product.id}', '${String(product.name).replace(/'/g, "\\'")}', ${Number(product.price || 0)}, ${Number(product.stock || 0)})">
                        <i class="fas fa-cart-plus"></i> Thêm vào giỏ
                    </button>
                </div>
            </div>
        `;
        featuredProductsContainer.appendChild(productCard);
    }

    function shuffleArray(array) {
        const copy = array.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    // Add to cart function
    window.addToCart = function(id, name, price, stock) {
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = cart.find(item => item.id === id);

        if (existingItem) {
            if (existingItem.quantity >= existingItem.stock) {
                alert('Không thể thêm sản phẩm này. Đã đạt số lượng tối đa trong kho.');
                return;
            }
            existingItem.quantity += 1;
        } else {
            if (stock <= 0) {
                alert('Sản phẩm này hiện không có sẵn trong kho.');
                return;
            }
            cart.push({
                id: id,
                name: name,
                price: price,
                stock: stock,
                quantity: 1
            });
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        showNotification(`${name} đã được thêm vào giỏ hàng!`);
    };

    // Update cart count
    function updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;
    }

    // Show notification
    function showNotification(message) {
        // Simple notification - you can enhance this
        alert(message);
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Initialize
    await loadFeaturedProducts();
    updateCartCount();

    // Update UI based on authentication state
    function updateAuthUI(user) {
        const loginLink = document.getElementById('login-link');
        const userInfo = document.getElementById('user-info');
        const adminLink = document.getElementById('admin-link');
        const userEmail = document.getElementById('user-email');

        if (user) {
            // User is signed in
            loginLink.style.display = 'none';
            userInfo.style.display = 'flex';
            userInfo.style.alignItems = 'center';
            userEmail.textContent = user.email;

            // Show profile link for logged-in users
            document.getElementById('profile-link').style.display = 'block';

            // Check if user is admin from Firestore user profile
            checkAdmin(user.uid).then(isAdmin => {
                adminLink.style.display = isAdmin ? 'block' : 'none';
            }).catch(error => {
                console.error('Lỗi kiểm tra admin:', error);
                adminLink.style.display = 'none';
            });
        } else {
            // User is signed out
            loginLink.style.display = 'block';
            userInfo.style.display = 'none';
            adminLink.style.display = 'none';
            document.getElementById('profile-link').style.display = 'none';
        }
    }

    // Check admin flag in Firestore
    async function checkAdmin(uid) {
        try {
            if (!window.db || !window.firestoreDoc || !window.firestoreGetDoc) return false;
            const userDoc = window.firestoreDoc(window.db, 'users', uid);
            const userSnapshot = await window.firestoreGetDoc(userDoc);
            if (!userSnapshot.exists()) return false;
            const data = userSnapshot.data();
            return data.isAdmin === true;
        } catch (error) {
            console.error('Error checking admin status:', error);
            return false;
        }
    }

    // Helper function to wait for Firebase Auth
    function waitForFirebaseAuth() {
        return new Promise((resolve) => {
            if (window.firebaseAuth) {
                resolve();
            } else {
                const checkAuth = setInterval(() => {
                    if (window.firebaseAuth) {
                        clearInterval(checkAuth);
                        resolve();
                    }
                }, 100);
            }
        });
    }
});