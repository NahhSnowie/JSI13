// Admin panel functionality with Firebase
document.addEventListener('DOMContentLoaded', async function() {
    // Wait for Firebase and check admin authorization
    await waitForFirebaseAndCheckAdmin();

    // Product management
    const productForm = document.getElementById('product-form');
    const productsList = document.getElementById('products-list');

    // Load existing data
    loadProducts();

    // Check Firebase and admin role
    function waitForFirebaseAndCheckAdmin() {
        return new Promise((resolve) => {
            const checkAuth = setInterval(() => {
                if (window.firebaseAuth && window.db) {
                    clearInterval(checkAuth);
                    
                    // Check admin role
                    window.onAuthStateChanged(window.firebaseAuth, async (user) => {
                        if (!user) {
                            window.location.href = './login.html';
                            return;
                        }

                        // Check if user is admin
                        try {
                            const userDocRef = window.doc(window.db, 'users', user.uid);
                            const userSnapshot = await window.firestoreGetDoc(userDocRef);
                            
                            if (!userSnapshot.exists() || !userSnapshot.data().isAdmin) {
                                alert('Bạn không có quyền truy cập trang Admin.');
                                window.location.href = './index.html';
                                return;
                            }
                            
                            updateFirebaseStatus('connected', '✅ Đã kết nối Firebase');
                            resolve();
                        } catch (error) {
                            console.error('Lỗi kiểm tra admin:', error);
                            alert('Có lỗi khi kiểm tra quyền admin.');
                            window.location.href = './index.html';
                        }
                    });
                }
            }, 100);

            // Timeout after 10 seconds
            setTimeout(() => {
                if (!window.firebaseAuth || !window.db) {
                    clearInterval(checkAuth);
                    updateFirebaseStatus('error', '❌ Không thể kết nối Firebase. Vui lòng kiểm tra config.');
                    resolve();
                }
            }, 10000);
        });
    }

    // Update Firebase status display
    function updateFirebaseStatus(status, message) {
        const statusElement = document.getElementById('firebase-status');
        if (statusElement) {
            statusElement.className = `firebase-status ${status}`;
            statusElement.querySelector('small').textContent = message;
        }
    }

    // Upload image to Cloudinary and return URL
    async function uploadProductImage(file) {
        if (!file) return null;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'jifyfumi'); // Thay bằng preset thực
        formData.append('cloud_name', 'dtjnxlwfh'); // Thay bằng cloud name thực

        try {
            const response = await fetch(`https://api.cloudinary.com/v1_1/dtjnxlwfh/image/upload`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            return data.secure_url;
        } catch (error) {
            console.error('Error uploading image:', error);
            return null;
        }
    }

    // Product form submission
    productForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = new FormData(productForm);
        const imageFile = formData.get('image');

        const product = {
            name: formData.get('name'),
            description: formData.get('description'),
            category: formData.get('category'),
            price: parseInt(formData.get('price')),
            stock: parseInt(formData.get('stock')),
            icon: formData.get('icon') || 'fas fa-tshirt',
            createdAt: new Date().toISOString()
        };

        // If image file is selected, upload and attach URL
        if (imageFile && imageFile.size > 0) {
            const url = await uploadProductImage(imageFile);
            if (url) {
                product.imageUrl = url;
            }
        }

        try {
            // Add to Firebase
            const docRef = await window.addDoc(window.collection(window.db, "products"), product);

            // Reset form and reload list
            productForm.reset();
            loadProducts();

            alert('Sản phẩm đã được thêm thành công!');
        } catch (error) {
            console.error("Error adding product: ", error);
            alert('Có lỗi xảy ra khi thêm sản phẩm. Vui lòng kiểm tra kết nối Firebase.');
        }
    });

    // Load and display products from Firebase
    async function loadProducts() {
        try {
            const querySnapshot = await window.getDocs(window.collection(window.db, "products"));
            productsList.innerHTML = '';

            if (querySnapshot.empty) {
                productsList.innerHTML = '<p class="empty">Chưa có sản phẩm nào.</p>';
                return;
            }

            querySnapshot.forEach((doc) => {
                const product = { id: doc.id, ...doc.data() };
                const productItem = document.createElement('div');
                productItem.className = 'list-item';
                productItem.innerHTML = `
                    <div class="item-info">
                        <div class="item-image">
                            <img src="${product.imageUrl || 'https://via.placeholder.com/100x100?text=No+Image'}" alt="${product.name}" />
                        </div>
                        <div class="item-details-main">
                            <div class="item-header">
                                <i class="${product.icon}"></i>
                                <strong>${product.name}</strong>
                                <span class="category">${getCategoryName(product.category)}</span>
                            </div>
                            <div class="item-details">
                                <p>${product.description || 'Không có mô tả'}</p>
                                <div class="item-meta">
                                    <span>Giá: ${product.price.toLocaleString('vi-VN')} VND</span>
                                    <span>Kho: ${product.stock}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="item-actions">
                        <button class="edit-btn" onclick="editProduct('${product.id}')">
                            <i class="fas fa-edit"></i> Sửa
                        </button>
                        <button class="delete-btn" onclick="deleteProduct('${product.id}')">
                            <i class="fas fa-trash"></i> Xóa
                        </button>
                    </div>
                `;
                productsList.appendChild(productItem);
            });
        } catch (error) {
            console.error("Error loading products: ", error);
            updateFirebaseStatus('error', '❌ Lỗi tải dữ liệu từ Firebase');
            productsList.innerHTML = '<p class="empty">Không thể tải sản phẩm. Đang sử dụng dữ liệu local.</p>';
            // Fallback to localStorage if Firebase fails
            loadProductsFromLocalStorage();
        }
    }

    // Fallback function for localStorage
    function loadProductsFromLocalStorage() {
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        productsList.innerHTML = '';

        if (products.length === 0) {
            productsList.innerHTML = '<p class="empty">Chưa có sản phẩm nào.</p>';
            return;
        }

        products.forEach(product => {
            const productItem = document.createElement('div');
            productItem.className = 'list-item';
            productItem.innerHTML = `
                <div class="item-info">
                    <div class="item-image">
                        <img src="${product.imageUrl || 'https://via.placeholder.com/100x100?text=No+Image'}" alt="${product.name}" />
                    </div>
                    <div class="item-header">
                        <i class="${product.icon}"></i>
                        <strong>${product.name}</strong>
                        <span class="category">${getCategoryName(product.category)}</span>
                    </div>
                    <div class="item-details">
                        <p>${product.description || 'Không có mô tả'}</p>
                        <div class="item-meta">
                            <span>Giá: ${product.price.toLocaleString('vi-VN')} VND</span>
                            <span>Kho: ${product.stock}</span>
                        </div>
                    </div>
                </div>
                <div class="item-actions">
                    <button class="edit-btn" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i> Sửa
                    </button>
                    <button class="delete-btn" onclick="deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i> Xóa
                    </button>
                </div>
            `;
            productsList.appendChild(productItem);
        });
    }

    // Helper function to get category name
    function getCategoryName(category) {
        const categories = {
            'men': 'Nam',
            'women': 'Nữ',
            'kids': 'Trẻ em',
            'accessories': 'Phụ kiện'
        };
        return categories[category] || category;
    }

    // Global functions for edit/delete
    window.editProduct = async function(id) {
        try {
            const docRef = window.doc(window.db, "products", id);
            const docSnap = await window.getDocs(window.collection(window.db, "products"));
            let product = null;

            docSnap.forEach((doc) => {
                if (doc.id === id) {
                    product = { id: doc.id, ...doc.data() };
                }
            });

            if (product) {
                // Populate form with product data
                productForm.name.value = product.name;
                productForm.description.value = product.description;
                productForm.category.value = product.category;
                productForm.price.value = product.price;
                productForm.stock.value = product.stock;
                productForm.icon.value = product.icon;

                // Change submit button to update
                const submitBtn = productForm.querySelector('button[type="submit"]');
                submitBtn.textContent = 'Cập nhật sản phẩm';

                // Update form submission to edit mode
                productForm.onsubmit = async function(e) {
                    e.preventDefault();

                    const updatedProduct = {
                        name: productForm.name.value,
                        description: productForm.description.value,
                        category: productForm.category.value,
                        price: parseInt(productForm.price.value),
                        stock: parseInt(productForm.stock.value),
                        icon: productForm.icon.value,
                        updatedAt: new Date().toISOString()
                    };

                    const imageFile = productForm.image.files && productForm.image.files[0];
                    if (imageFile && imageFile.size > 0) {
                        const url = await uploadProductImage(imageFile);
                        if (url) {
                            updatedProduct.imageUrl = url;
                        }
                    }

                    try {
                        await window.updateDoc(docRef, updatedProduct);
                        loadProducts();

                        // Reset form
                        productForm.reset();
                        submitBtn.textContent = 'Thêm sản phẩm';
                        productForm.onsubmit = null; // Reset to original handler

                        alert('Sản phẩm đã được cập nhật!');
                    } catch (error) {
                        console.error("Error updating product: ", error);
                        alert('Có lỗi xảy ra khi cập nhật sản phẩm.');
                    }
                };
            }
        } catch (error) {
            console.error("Error getting product: ", error);
            alert('Có lỗi xảy ra khi tải thông tin sản phẩm.');
        }
    };

    window.deleteProduct = async function(id) {
        if (confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
            try {
                await window.deleteDoc(window.doc(window.db, "products", id));
                loadProducts();
                alert('Sản phẩm đã được xóa!');
            } catch (error) {
                console.error("Error deleting product: ", error);
                alert('Có lỗi xảy ra khi xóa sản phẩm.');
            }
        }
    };

    // Sync products with shop page
    async function syncProductsToShop() {
        try {
            const querySnapshot = await window.getDocs(window.collection(window.db, "products"));
            const products = [];
            querySnapshot.forEach((doc) => {
                products.push({ id: doc.id, ...doc.data() });
            });
            localStorage.setItem('adminProducts', JSON.stringify(products));
            // Trigger storage event for other tabs/windows
            window.dispatchEvent(new StorageEvent('storage', {
                key: 'adminProducts',
                newValue: JSON.stringify(products)
            }));
        } catch (error) {
            console.error("Error syncing products: ", error);
        }
    }

    // Sync on page load and when products change
    syncProductsToShop();
});