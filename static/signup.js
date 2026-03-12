
const form = document.getElementById("signup-form");
const errorDiv = document.getElementById("error-message");
const successDiv = document.getElementById("success-message");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Hide any previous messages
    errorDiv.style.display = "none";
    successDiv.style.display = "none";

    const username = form.username.value;
    const password = form.password.value;

    try {
        const res = await fetch("/api/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok) {
            // Success! Show message and redirect
            successDiv.textContent = "Signup successful! Redirecting to login...";
            successDiv.style.display = "block";
            setTimeout(() => {
                window.location.href = "/login";
            }, 2000);
        } else {
            // Error! Show the error message
            errorDiv.textContent = data.message || "Signup failed";
            errorDiv.style.display = "block";
        }
    } catch (error) {
        console.error("Error:", error);
        errorDiv.textContent = "An error occurred. Please try again.";
        errorDiv.style.display = "block";
    }
});
