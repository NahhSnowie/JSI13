// Login form submission with Firebase Auth
document.addEventListener('DOMContentLoaded', function() {
    // Wait for Firebase to initialize
    waitForFirebaseAuth().then(async () => {
        // Check for redirect result
        try {
            const result = await window.getRedirectResult(window.firebaseAuth);
            if (result.user) {
                console.log('Google login successful:', result.user.email);
                alert('Đăng nhập bằng Google thành công!');
                window.location.href = './index.html';
                return;
            }
        } catch (error) {
            console.error('Redirect result error:', error);
        }

        // Check if user is already logged in
        window.onAuthStateChanged(window.firebaseAuth, (user) => {
            if (user) {
                // User is signed in, redirect to home
                console.log('User already logged in:', user.email);
                window.location.href = './index.html';
            }
        });

        // Google Sign In
        document.getElementById('google-signin-btn').addEventListener('click', async function() {
            try {
                // Sign in with Google using redirect
                await window.signInWithRedirect(window.firebaseAuth, window.googleProvider);
            } catch (error) {
                console.error('Google login error:', error);
                let errorMessage = 'Đăng nhập bằng Google thất bại. ';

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
    });

    // Login form submission
    document.getElementById('login-form').addEventListener('submit', async function(event) {
        event.preventDefault();

        const email = document.querySelector('input[name="email"]').value.trim();
        const password = document.querySelector('input[name="password"]').value;

        // Basic validation
        if (!email) {
            alert('Vui lòng nhập email');
            return;
        }

        if (!password) {
            alert('Vui lòng nhập mật khẩu');
            return;
        }

        try {
            // Sign in with Firebase Auth
            const userCredential = await window.signInWithEmailAndPassword(window.firebaseAuth, email, password);
            const user = userCredential.user;

            console.log('Login successful:', user.email);
            alert('Đăng nhập thành công!');

            // Redirect to home page
            window.location.href = './index.html';

        } catch (error) {
            console.error('Login error:', error);
            let errorMessage = 'Đăng nhập thất bại. ';

            switch (error.code) {
                case 'auth/user-not-found':
                    errorMessage += 'Email không tồn tại.';
                    break;
                case 'auth/wrong-password':
                    errorMessage += 'Mật khẩu không đúng.';
                    break;
                case 'auth/invalid-email':
                    errorMessage += 'Email không hợp lệ.';
                    break;
                case 'auth/user-disabled':
                    errorMessage += 'Tài khoản đã bị vô hiệu hóa.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage += 'Quá nhiều lần thử. Vui lòng thử lại sau.';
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