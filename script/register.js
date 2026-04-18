// Register form validation and submission with Firebase Auth
document.addEventListener('DOMContentLoaded', function() {
    // Wait for Firebase to initialize
    waitForFirebaseAuth().then(() => {
        // Check if user is already logged in
        window.onAuthStateChanged(window.firebaseAuth, (user) => {
            if (user) {
                // User is signed in, redirect to home
                console.log('User already logged in:', user.email);
                window.location.href = './index.html';
            }
        });
    });

    // Register form submission
    document.getElementById('register-form').addEventListener('submit', async function(event) {
        event.preventDefault();

        const fullname = document.querySelector('input[name="fullname"]').value.trim();
        const email = document.querySelector('input[name="email"]').value.trim();
        const password = document.querySelector('input[name="password"]').value;
        const confirmPassword = document.querySelector('input[name="confirm_password"]').value;

        // Basic validation
        if (!fullname) {
            alert('Vui lòng nhập họ và tên');
            return;
        }

        if (!email) {
            alert('Vui lòng nhập email');
            return;
        }

        if (!password) {
            alert('Vui lòng nhập mật khẩu');
            return;
        }

        if (password.length < 6) {
            alert('Mật khẩu phải có ít nhất 6 ký tự');
            return;
        }

        if (password !== confirmPassword) {
            alert('Mật khẩu xác nhận không khớp');
            return;
        }

        try {
            // Create user with Firebase Auth
            const userCredential = await window.createUserWithEmailAndPassword(window.firebaseAuth, email, password);
            const user = userCredential.user;

            console.log('Registration successful:', user.email);
            alert('Đăng ký thành công! Bạn sẽ được chuyển hướng đến trang đăng nhập.');

            // Redirect to login page
            window.location.href = './login.html';

        } catch (error) {
            console.error('Registration error:', error);
            let errorMessage = 'Đăng ký thất bại. ';

            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage += 'Email đã được sử dụng.';
                    break;
                case 'auth/invalid-email':
                    errorMessage += 'Email không hợp lệ.';
                    break;
                case 'auth/weak-password':
                    errorMessage += 'Mật khẩu quá yếu.';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage += 'Đăng ký tài khoản chưa được bật.';
                    break;
                default:
                    errorMessage += 'Vui lòng kiểm tra kết nối và thử lại.';
            }

            alert(errorMessage);
        }
    });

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
    // Google Sign In
    document.getElementById('google-signin-btn').addEventListener('click', async function() {
        try {
            // Sign in with Google
            const result = await window.signInWithPopup(window.firebaseAuth, window.googleProvider);
            const user = result.user;

            console.log('Google registration successful:', user.email);
            alert('Đăng ký bằng Google thành công!');

            // Redirect to home page
            window.location.href = './index.html';

        } catch (error) {
            console.error('Google registration error:', error);
            let errorMessage = 'Đăng ký bằng Google thất bại. ';

            switch (error.code) {
                case 'auth/popup-closed-by-user':
                    errorMessage += 'Popup đã bị đóng.';
                    break;
                case 'auth/popup-blocked':
                    errorMessage += 'Popup bị chặn. Vui lòng cho phép popup.';
                    break;
                case 'auth/account-exists-with-different-credential':
                    errorMessage += 'Tài khoản đã tồn tại với phương thức đăng nhập khác.';
                    break;
                default:
                    errorMessage += 'Vui lòng thử lại.';
            }

            alert(errorMessage);
        }
    });