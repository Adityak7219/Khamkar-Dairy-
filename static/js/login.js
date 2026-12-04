document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const mobileInput = document.getElementById("mobile");
    const otpInput = document.getElementById("otp");
    const sendLoginOtpBtn = document.getElementById("sendLoginOtpBtn");
    const loginOtpStatus = document.getElementById("loginOtpStatus");
    const loginBtn = document.getElementById("loginBtn");
    const mobileError = document.getElementById("mobileError");
    const otpError = document.getElementById("otpError");

    function getCSRFToken() {
        const input = document.querySelector('[name=csrfmiddlewaretoken]');
        if (input) return input.value;
        const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
        return match ? decodeURIComponent(match[1]) : "";
    }

    function showOtpStatus(msg, isError) {
        if (!loginOtpStatus) return;
        loginOtpStatus.style.display = "block";
        loginOtpStatus.style.background = isError ? "#fee2e2" : "#dcfce7";
        loginOtpStatus.style.color = isError ? "#b91c1c" : "#166534";
        loginOtpStatus.textContent = msg;
    }

    if (mobileInput) {
        mobileInput.addEventListener("input", function () {
            this.value = this.value.replace(/\D/g, "").slice(0, 10);
            if (mobileError) mobileError.textContent = "";
            mobileInput.style.borderColor = "";
        });
    }

    if (otpInput) {
        otpInput.addEventListener("input", function () {
            this.value = this.value.replace(/\D/g, "").slice(0, 6);
            if (otpError) otpError.textContent = "";
            otpInput.style.borderColor = "";
        });
    }

    if (sendLoginOtpBtn) {
        sendLoginOtpBtn.addEventListener("click", function () {
            const mobile = mobileInput ? mobileInput.value.trim() : "";
            if (!/^[0-9]{10}$/.test(mobile)) {
                if (mobileError) mobileError.textContent = "Please enter a valid 10-digit mobile number.";
                if (mobileInput) mobileInput.style.borderColor = "#d93025";
                return;
            }

            sendLoginOtpBtn.disabled = true;
            sendLoginOtpBtn.textContent = "Sending...";

            fetch("/auth/send-otp/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()
                },
                body: JSON.stringify({ mobile: mobile, purpose: "login" })
            })
            .then(function (res) { return res.json(); })
            .then(function (data) {
                sendLoginOtpBtn.disabled = false;
                sendLoginOtpBtn.textContent = "Resend OTP";

                if (data.error) {
                    showOtpStatus(data.error, true);
                    return;
                }

                const demoSuffix = data.demo_otp ? " (OTP: " + data.demo_otp + ")" : "";
                showOtpStatus((data.message || "OTP sent!") + demoSuffix, false);
                if (otpInput) otpInput.focus();
            })
            .catch(function () {
                sendLoginOtpBtn.disabled = false;
                sendLoginOtpBtn.textContent = "Send OTP";
                showOtpStatus("Failed to send OTP. Please try again.", true);
            });
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            const mobile = mobileInput ? mobileInput.value.trim() : "";
            const otp = otpInput ? otpInput.value.trim() : "";
            let valid = true;

            if (!/^[0-9]{10}$/.test(mobile)) {
                if (mobileError) mobileError.textContent = "Please enter a valid 10-digit mobile number.";
                if (mobileInput) mobileInput.style.borderColor = "#d93025";
                valid = false;
            }

            if (!/^[0-9]{6}$/.test(otp)) {
                if (otpError) otpError.textContent = "Please enter the 6-digit OTP sent to your mobile.";
                if (otpInput) otpInput.style.borderColor = "#d93025";
                valid = false;
            }

            if (!valid) {
                event.preventDefault();
                return;
            }

            if (loginBtn) {
                loginBtn.classList.add("loading");
                loginBtn.innerHTML = "<span>⏳</span><span>Verifying OTP...</span>";
            }
        });
    }

});
