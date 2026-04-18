document.addEventListener('DOMContentLoaded', function() {
    const statusMessage = document.getElementById('status-message');
    const profileForm = document.getElementById('profile-form');
    const profileFormContainer = document.getElementById('profile-form-container');

    const emailDisplay = document.getElementById('email');
    const phoneDisplay = document.getElementById('phone-display');
    const usernameDisplay = document.getElementById('username-display');
    const usernameText = document.getElementById('username-text');
    const bioDisplay = document.getElementById('bio-display');
    const roleDisplay = document.getElementById('role-display');

    const emailInput = document.getElementById('email-input');
    const usernameInput = document.getElementById('username-input');
    const bioInput = document.getElementById('bio-input');
    const phoneInput = document.getElementById('phone-input');

    const avatarInput = document.getElementById('avatar-input');
    const avatarPreview = document.getElementById('avatar-preview');
   

    const editDetailsBtn = document.getElementById('edit-details-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    let currentUser = null;
    let currentUserDocRef = null;
    let currentProfileData = {};

    waitForFirebaseAuth().then(() => {
        window.onAuthStateChanged(window.firebaseAuth, async (user) => {
            if (!user) {
                window.location.href = './login.html';
                return;
            }

            currentUser = user;
            currentUserDocRef = window.firestoreDoc(window.db, 'users', user.uid);
            await loadProfile();
        });
    });

    profileForm.addEventListener('submit', async function(event) {
        event.preventDefault();

        if (!currentUser) {
            alert('Vui lòng đăng nhập trước khi cập nhật profile.');
            return;
        }

        const username = usernameInput.value.trim();
        const bio = bioInput.value.trim();
        const phone = phoneInput.value.trim();

        if (!username) {
            alert('Username không được để trống.');
            return;
        }

        if (phone && !/^\+?[0-9]{8,15}$/.test(phone)) {
            alert('Số điện thoại không hợp lệ. Vui lòng nhập 8-15 chữ số.');
            return;
        }

        try {
            await window.firestoreUpdateDoc(currentUserDocRef, {
                username,
                bio,
                phone,
                email: currentUser.email || '',
                updatedAt: new Date().toISOString(),
            });

            currentProfileData.username = username;
            currentProfileData.bio = bio;
            currentProfileData.phone = phone;

            usernameDisplay.textContent = username;
            usernameText.textContent = username;
            bioDisplay.textContent = bio || 'Chưa có mô tả.';
            phoneDisplay.textContent = phone || 'Chưa có số.';

            emailDisplay.textContent = currentUser.email || '';
            emailInput.value = currentUser.email || '';

            showStatus('Lưu profile thành công.', 'text-success');
            profileFormContainer.style.display = 'none';
        } catch (error) {
            console.error('Lỗi khi lưu profile:', error);
            showStatus('Lưu profile thất bại. Vui lòng thử lại.', 'text-danger');
        }
    });

    editDetailsBtn.addEventListener('click', () => {
        if (!currentProfileData) return;

        profileFormContainer.style.display = 'block';
        emailInput.value = currentUser.email || '';
        usernameInput.value = currentProfileData.username || '';
        bioInput.value = currentProfileData.bio || '';
        phoneInput.value = currentProfileData.phone || '';
    });

    cancelEditBtn.addEventListener('click', () => {
        profileFormContainer.style.display = 'none';
    });

    avatarInput.addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file || !currentUser) return;

        const path = `users/${currentUser.uid}/avatar_${Date.now()}_${file.name}`;
        await uploadImageAndSetProfile(file, path, 'avatarUrl', avatarPreview);
    });

    document.getElementById('signout-btn').addEventListener('click', async function() {
        try {
            await window.signOut(window.firebaseAuth);
            window.location.href = './login.html';
        } catch (error) {
            console.error('Lỗi khi đăng xuất:', error);
            alert('Có lỗi khi đăng xuất.');
        }
    });

    async function loadProfile() {
        try {
            const docSnap = await window.firestoreGetDoc(currentUserDocRef);

            if (docSnap.exists()) {
                currentProfileData = docSnap.data();
            } else {
                currentProfileData = {
                    username: '',
                    bio: '',
                    phone: '',
                    email: currentUser.email || '',
                    avatarUrl: '',
                    isAdmin: false,
                };
                await window.firestoreSetDoc(currentUserDocRef, {
                    ...currentProfileData,
                    createdAt: new Date().toISOString(),
                });
            }

            usernameDisplay.textContent = currentProfileData.username || 'Chưa đặt tên';
            usernameText.textContent = currentProfileData.username || 'Chưa đặt tên';
            bioDisplay.textContent = currentProfileData.bio || 'Mô tả ngắn chưa cập nhật.';
            phoneDisplay.textContent = currentProfileData.phone || 'Chưa có số.';
            emailDisplay.textContent = currentProfileData.email || currentUser.email || '';
            roleDisplay.textContent = currentProfileData.isAdmin ? 'Admin' : 'Khách hàng';

            emailInput.value = currentProfileData.email || currentUser.email || '';
            usernameInput.value = currentProfileData.username || '';
            bioInput.value = currentProfileData.bio || '';
            phoneInput.value = currentProfileData.phone || '';

            if (currentProfileData.avatarUrl) {
                avatarPreview.src = currentProfileData.avatarUrl;
                avatarPreview.style.display = 'block';
                avatarPreview.onerror = () => {
                    avatarPreview.style.display = 'none';
                };
            } else {
                avatarPreview.style.display = 'none';
            }

            showStatus('Đã tải dữ liệu profile.', 'text-success');
        } catch (error) {
            console.error('Lỗi khi nạp profile:', error);
            showStatus('Không tải được profile. Vui lòng refresh trang.', 'text-danger');
        }
    }

    async function uploadImageAndSetProfile(file, storagePath, fieldName, previewImg) {
        if (!file.type.startsWith('image/')) {
            showStatus('Vui lòng chọn file ảnh (jpg/png...).', 'text-danger');
            return;
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
        const safePath = storagePath.replace(/[^a-zA-Z0-9_\-\/.]/g, '_').replace(/__+/g, '_');

        try {
            showStatus('Đang tải ảnh lên...', 'text-info');

            const storageRef = window.storageRef(window.storage, safePath.replace(/[^a-zA-Z0-9_\-\/.]/g, '_'));
            await window.storageUploadBytes(storageRef, file);
            const downloadURL = await window.storageGetDownloadURL(storageRef);

            await window.firestoreUpdateDoc(currentUserDocRef, {
                [fieldName]: downloadURL,
                updatedAt: new Date().toISOString(),
            });

            currentProfileData[fieldName] = downloadURL;
            previewImg.src = downloadURL;
            previewImg.style.display = 'block';

            if (fieldName === 'avatarUrl') {
                usernameDisplay.style.visibility = 'visible';
            }

            showStatus('Tải ảnh thành công.', 'text-success');
        } catch (error) {
            console.error('Lỗi upload ảnh:', error);
            showStatus('Tải ảnh thất bại. Vui lòng thử lại.', 'text-danger');
        }
    }

    function showStatus(message, className) {
        statusMessage.textContent = message;
        statusMessage.className = className;
    }

    function waitForFirebaseAuth() {
        return new Promise((resolve) => {
            if (window.firebaseAuth) {
                resolve();
            } else {
                const check = setInterval(() => {
                    if (window.firebaseAuth) {
                        clearInterval(check);
                        resolve();
                    }
                }, 100);
            }
        });
    }
});