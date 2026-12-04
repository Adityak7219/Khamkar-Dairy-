/* =========================================================
   PASSWORD SHOW / HIDE
========================================================= */

const passwordInput =
    document.getElementById("password");

const confirmPasswordInput =
    document.getElementById("confirm_password");

const showPassword =
    document.getElementById("showPassword");

const showConfirmPassword =
    document.getElementById("showConfirmPassword");


if (showPassword) {

    showPassword.addEventListener("click", function () {

        if (passwordInput.type === "password") {

            passwordInput.type = "text";

            showPassword.textContent = "🙈";

        } else {

            passwordInput.type = "password";

            showPassword.textContent = "👁";

        }

    });

}


if (showConfirmPassword) {

    showConfirmPassword.addEventListener("click", function () {

        if (confirmPasswordInput.type === "password") {

            confirmPasswordInput.type = "text";

            showConfirmPassword.textContent = "🙈";

        } else {

            confirmPasswordInput.type = "password";

            showConfirmPassword.textContent = "👁";

        }

    });

}


/* =========================================================
   PASSWORD VALIDATION
========================================================= */

const lengthRule =
    document.getElementById("lengthRule");

const letterRule =
    document.getElementById("letterRule");

const specialRule =
    document.getElementById("specialRule");


passwordInput.addEventListener("input", function () {

    const password = passwordInput.value;


    /* 8 characters */

    if (password.length >= 8) {

        lengthRule.classList.add("valid");

    } else {

        lengthRule.classList.remove("valid");

    }


    /* Letters + numbers */

    if (
        /[A-Za-z]/.test(password) &&
        /[0-9]/.test(password)
    ) {

        letterRule.classList.add("valid");

    } else {

        letterRule.classList.remove("valid");

    }


    /* Special character */

    if (
        /[^A-Za-z0-9]/.test(password)
    ) {

        specialRule.classList.add("valid");

    } else {

        specialRule.classList.remove("valid");

    }

});


/* =========================================================
   MOBILE NUMBER
========================================================= */

const mobileInput =
    document.getElementById("mobile");

const otpInput =
    document.getElementById("otp");

const sendSignupOtpBtn =
    document.getElementById("sendSignupOtpBtn");

const signupOtpStatus =
    document.getElementById("signupOtpStatus");

function getSignupCSRFToken() {
    const input = document.querySelector('[name=csrfmiddlewaretoken]');
    if (input) return input.value;
    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : "";
}

function showSignupOtpStatus(msg, isError) {
    if (!signupOtpStatus) return;
    signupOtpStatus.style.display = "block";
    signupOtpStatus.style.background = isError ? "#fee2e2" : "#dcfce7";
    signupOtpStatus.style.color = isError ? "#b91c1c" : "#166534";
    signupOtpStatus.textContent = msg;
}

mobileInput.addEventListener("input", function () {

    this.value =
        this.value.replace(/\D/g, "").slice(0, 10);

});

if (otpInput) {
    otpInput.addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "").slice(0, 6);
    });
}

if (sendSignupOtpBtn) {
    sendSignupOtpBtn.addEventListener("click", function () {
        const mobile = mobileInput.value.trim();
        if (!/^[0-9]{10}$/.test(mobile)) {
            showSignupOtpStatus("Please enter a valid 10-digit mobile number first.", true);
            return;
        }

        sendSignupOtpBtn.disabled = true;
        sendSignupOtpBtn.textContent = "Sending...";

        fetch("/auth/send-otp/", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getSignupCSRFToken()
            },
            body: JSON.stringify({ mobile: mobile, purpose: "register" })
        })
        .then(function (res) { return res.json(); })
        .then(function (data) {
            sendSignupOtpBtn.disabled = false;
            sendSignupOtpBtn.textContent = "Resend OTP";

            if (data.error) {
                showSignupOtpStatus(data.error, true);
                return;
            }

            const demoSuffix = data.demo_otp ? " (OTP: " + data.demo_otp + ")" : "";
            showSignupOtpStatus((data.message || "OTP sent!") + demoSuffix, false);
            if (otpInput) otpInput.focus();
        })
        .catch(function () {
            sendSignupOtpBtn.disabled = false;
            sendSignupOtpBtn.textContent = "Send OTP";
            showSignupOtpStatus("Failed to send OTP. Please try again.", true);
        });
    });
}


/* =========================================================
   SIGNUP FORM
========================================================= */

const signupForm =
    document.getElementById("signupForm");


signupForm.addEventListener("submit", function (event) {

    const mobile = mobileInput.value.trim();
    const otp = otpInput ? otpInput.value.trim() : "";

    if (!/^[0-9]{10}$/.test(mobile)) {
        event.preventDefault();
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }

    if (!/^[0-9]{6}$/.test(otp)) {
        event.preventDefault();
        alert("Please enter the 6-digit OTP sent to your mobile number.");
        return;
    }

    const password =
        passwordInput.value;

    const confirmPassword =
        confirmPasswordInput.value;

    const terms =
        document.getElementById("terms");


    /* Password length */

    if (password.length < 8) {

        event.preventDefault();

        alert(
            "Password must contain at least 8 characters."
        );

        return;

    }


    /* Letters and numbers */

    if (
        !/[A-Za-z]/.test(password) ||
        !/[0-9]/.test(password)
    ) {

        event.preventDefault();

        alert(
            "Password must contain letters and numbers."
        );

        return;

    }


    /* Special character */

    if (
        !/[^A-Za-z0-9]/.test(password)
    ) {

        event.preventDefault();

        alert(
            "Password must contain a special character."
        );

        return;

    }


    /* Confirm password */

    if (password !== confirmPassword) {

        event.preventDefault();

        alert(
            "Password and Confirm Password do not match."
        );

        return;

    }


    /* Terms */

    if (!terms.checked) {

        event.preventDefault();

        alert(
            "Please accept Terms & Conditions."
        );

        return;

    }

});


/* =========================================================
   GOOGLE SIGNUP
========================================================= */

const googleSignup =
    document.getElementById("googleSignup");


if (googleSignup) {

    googleSignup.addEventListener("click", function () {

        alert(
            "Google Sign Up will work after Google authentication is configured."
        );

    });

}