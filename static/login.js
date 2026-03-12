const form = document.getElementById("login-form");
const errorDiv = document.getElementById("error-message");

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    errorDiv.style.display = "none";
    errorDiv.textContent = "";

    const username = form.username.value;
    const password = form.password.value;

    try {
        const res = await fetch("/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok) {
            console.log("Login successful:", data);
            // Store user_id in localStorage so you know who's logged in
            localStorage.setItem("user_id", data.user_id);
            localStorage.setItem("username", data.username);  // <-- Store username as well
            // Redirect to quests page
            window.location.href = "/quests";
        } else {
            // Show error message on the page
            errorDiv.textContent = data.message || "Login failed";
            errorDiv.style.display = "block";
        }
    } catch (error) {
        console.error("Error occurred during login:", error);
        errorDiv.textContent = "An error occurred. Please try again.";
        errorDiv.style.display = "block";
    }
});