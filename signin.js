var firebaseConfig = {
        apiKey: "AIzaSyAJuPjfPE32vGkHpI6gRkuDGFsG1W21QzA",
        authDomain: "login-form-57c2e.firebaseapp.com",
        projectId: "login-form-57c2e",
        storageBucket: "login-form-57c2e.appspot.com",
        messagingSenderId: "750823092935",
        appId: "1:750823092935:web:8acd7fed703769be7584e2"
      };

      firebase.initializeApp(firebaseConfig);

      let isSignUpMode = false;
      const form = document.getElementById('signinForm');
      const submitBtn = document.getElementById('submitBtn');
      const toggleAuth = document.getElementById('toggleAuth');
      const welcomeTitle = document.querySelector('.welcome-title');
      const messageContainer = document.getElementById('message-container');

    
      function showMessage(message, type = 'error') {
        messageContainer.innerHTML = `<div class="${type}-message">${message}</div>`;
        setTimeout(() => {
          messageContainer.innerHTML = '';
        }, 5000);
      }

      toggleAuth.addEventListener('click', (e) => {
        e.preventDefault();
        isSignUpMode = !isSignUpMode;
        
        if (isSignUpMode) {
          submitBtn.textContent = 'Sign Up';
          toggleAuth.textContent = 'Sign In';
          welcomeTitle.textContent = 'Create Account';
          toggleAuth.previousElementSibling.textContent = 'Already have an account? ';
        } else {
          submitBtn.textContent = 'Sign In';
          toggleAuth.textContent = 'Sign Up';
          welcomeTitle.textContent = 'Welcome Back!';
          toggleAuth.previousElementSibling.textContent = "Don't have an account? ";
        }
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (!email || !password) {
          showMessage('Please fill in all fields.');
          return;
        }

        if (password.length < 6) {
          showMessage('Password must be at least 6 characters long.');
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = isSignUpMode ? 'Creating Account...' : 'Signing In...';

        const authMethod = isSignUpMode 
          ? firebase.auth().createUserWithEmailAndPassword(email, password)
          : firebase.auth().signInWithEmailAndPassword(email, password);

        authMethod
          .then((userCredential) => {
            const user = userCredential.user;
            console.log('Success:', user.uid);
            showMessage(
              isSignUpMode ? 'Account created successfully!' : 'Signed in successfully!', 
              'success'
            );
            
            // Redirect to dashboard after successful authentication
            setTimeout(() => {
              window.location.href = 'dashboard.html';
            }, 1500);
          })
          .catch((error) => {
            console.error('Auth Error:', error);
            let errorMessage = 'An error occurred. Please try again.';
            
            switch (error.code) {
              case 'auth/user-not-found':
                errorMessage = 'No account found with this email address.';
                break;
              case 'auth/wrong-password':
                errorMessage = 'Incorrect password.';
                break;
              case 'auth/email-already-in-use':
                errorMessage = 'An account with this email already exists.';
                break;
              case 'auth/weak-password':
                errorMessage = 'Password is too weak.';
                break;
              case 'auth/invalid-email':
                errorMessage = 'Invalid email address.';
                break;
              case 'auth/too-many-requests':
                errorMessage = 'Too many failed attempts. Please try again later.';
                break;
            }
            
            showMessage(errorMessage);
          })
          .finally(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = isSignUpMode ? 'Sign Up' : 'Sign In';
          });
      });

      // Check if user is already signed in
      firebase.auth().onAuthStateChanged((user) => {
        const displayUsername = document.getElementById('displayUsername');
        const displayEmail = document.getElementById('displayEmail');
        
        if (user) {
          console.log('User signed in:', user.uid);
          
          // Update user profile display
          const username = user.displayName || user.email.split('@')[0] || 'User';
          displayUsername.textContent = username;
          displayEmail.textContent = user.email;
          
          // If on signin page and user is already signed in, optionally redirect
          if (window.location.pathname.includes('signin')) {
            // Uncomment the line below if you want to auto-redirect signed-in users
            // window.location.href = 'dashboard.html';
          }
        } else {
          // User is signed out
          displayUsername.textContent = 'Guest User';
          displayEmail.textContent = 'Not signed in';
        }
      });