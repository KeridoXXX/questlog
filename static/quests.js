const userId = localStorage.getItem("user_id");
const userName = localStorage.getItem("username");
if (!userId) {
    window.location.href = "login.html"; //gtfo until u are logged in init
}

//document.getElementById("show-me-user").textContent = "Logged in as user ID: " + userId;
document.getElementById("custom-quest-log").textContent = userName + "'s Quest Log";

let selectedQuestElement = null;
let selectedQuest = null;  // <-- Track the actual quest object

// Fetch quests from the API
async function loadQuests() {
    try {
        const res = await fetch(`/api/quests?user_id=${userId}`);
        const quests = await res.json();
        
        console.log("Quests:", quests);
        displayQuests(quests);
        
    } catch (error) {
        console.error("Error fetching quests:", error);
    }
}

function displayQuests(quests) {
    const questList = document.getElementById("quest-list");
    questList.innerHTML = "";

    quests.forEach(quest => {
        const li = document.createElement("li");
        
        // Create a container for text and icon with justify-between
        const container = document.createElement("div");
        container.className = "flex justify-between items-center";
        
        // Create and add the text
        const textSpan = document.createElement("span");
        textSpan.textContent = quest.title;
        
        // Create and add the icon
        const icon = document.createElement("img");
        const iconPath = quest.is_completed 
            ? "/static/icons/completed.png" 
            : "/static/icons/pending.png";
        icon.src = iconPath;
        // Different widths based on completion status
        icon.style.width = quest.is_completed ? "10px" : "6px";
        icon.style.height = "auto";
        icon.alt = quest.is_completed ? "completed" : "pending";
        
        container.appendChild(textSpan);
        container.appendChild(icon);
        li.appendChild(container);
        
        li.className = "p-2 cursor-pointer hover:bg-green-300";
        questList.appendChild(li);
        
        li.addEventListener("click", () => {
            if (selectedQuestElement) {
                selectedQuestElement.classList.remove("bg-green-300", "font-bold");
            }
            
            li.classList.add("bg-green-300", "font-bold");
            selectedQuestElement = li;
            selectedQuest = quest;  // <-- Store the quest object
            
            displayQuestDetails(quest);
        });
    });
    
    // Auto-select the first quest
    if (quests.length > 0) {
        const firstQuestElement = questList.firstChild;
        firstQuestElement.classList.add("bg-green-300", "font-bold");
        selectedQuestElement = firstQuestElement;
        selectedQuest = quests[0];
        displayQuestDetails(quests[0]);
    }
}

function displayQuestDetails(quest) {
    console.log("Displaying quest details:", quest);
    const detailDiv = document.getElementById("quest-details");
    detailDiv.innerHTML = `
        <h3 class="font-semibold">${quest.title}</h3>
        <p class="mt-2">${quest.description}</p>
    `;
    
    // Update the complete button text
    updateCompleteButtonText();
}

// Setup button listeners (only once, outside the loop)
document.getElementById("complete-quest").addEventListener("click", () => {
    if (selectedQuest) {
        const isCompleted = !selectedQuest.is_completed;
        console.log("Completing quest:", selectedQuest.quest_id);

        fetch(`/api/quests/${selectedQuest.quest_id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ is_completed: isCompleted })
        })
        .then(response => response.json())
        .then(data => {
            console.log("Quest updated:", data);
            loadQuests(); // Refresh the quest list
        })
        .catch(error => {
            console.error("Error completing quest:", error);
        });

    } else {
        console.log("No quest selected!");
    }
});

// Function to update the complete button text
function updateCompleteButtonText() {
    const completeBtn = document.getElementById("complete-quest");
    if (selectedQuest) {
        completeBtn.textContent = selectedQuest.is_completed ? "un-complete" : "complete";
    }
}

document.getElementById("edit-quest").addEventListener("click", () => {
    if (selectedQuest) {
        console.log("Editing quest:", selectedQuest.quest_id);
        enterEditMode(selectedQuest);
    } else {
        console.log("No quest selected!");
    }
});

document.getElementById("abandon-quest").addEventListener("click", () => {
    if (selectedQuest) {
        console.log("Abandoning quest:", selectedQuest.quest_id);
        fetch(`/api/quests/${selectedQuest.quest_id}`, {
            method: "DELETE"
        })
        .then(response => response.json())
        .then(data => {
            //console.log("Quest abandoned:", data);
            loadQuests(); // Refresh the quest list
        })
        .catch(error => {
            console.error("Error abandoning quest:", error);
        });
    } else {
        console.log("No quest selected!");
    }
});

// ===== MODE SWITCHING FUNCTIONS =====

function switchToViewMode() {
    document.getElementById("view-mode").style.display = "block";
    document.getElementById("edit-mode").style.display = "none";
    document.getElementById("action-buttons").style.display = "flex";
    document.getElementById("form-buttons").style.display = "none";
}

function switchToEditMode() {
    document.getElementById("view-mode").style.display = "none";
    document.getElementById("edit-mode").style.display = "block";
    document.getElementById("action-buttons").style.display = "none";
    document.getElementById("form-buttons").style.display = "flex";
}

// Enter EDIT mode (pre-populate form with existing quest data)
function enterEditMode(quest) {
    console.log("Entering edit mode for quest:", quest);
    
    // Populate form fields with existing data
    document.getElementById("quest-title").value = quest.title;
    document.getElementById("quest-description").value = quest.description;
    
    // Switch to edit mode UI
    switchToEditMode();
}

// Enter CREATE mode (empty form for new quest)
function enterCreateMode() {
    console.log("Entering create mode");
    
    // Clear form fields
    document.getElementById("quest-title").value = "";
    document.getElementById("quest-description").value = "";
    
    // Deselect current quest
    selectedQuest = null;
    if (selectedQuestElement) {
        selectedQuestElement.classList.remove("bg-gray-300", "font-bold");
        selectedQuestElement = null;
    }
    
    // Switch to edit mode UI
    switchToEditMode();
}

// ===== FORM BUTTON LISTENERS =====

document.getElementById("create-quest").addEventListener("click", () => {
    enterCreateMode();
});

document.getElementById("cancel-quest").addEventListener("click", () => {
    switchToViewMode();
    // If a quest was selected, show its details again
    if (selectedQuest) {
        displayQuestDetails(selectedQuest);
    }
});


// This is a function even tho its not named correct? The eventlistener fires an anonymous function?
document.getElementById("accept-quest").addEventListener("click", () => {
    const title = document.getElementById("quest-title").value.trim();
    const description = document.getElementById("quest-description").value.trim();
    
    // Validation: can't submit empty form
    if (!title || !description) {
        alert("Please fill in all fields!");
        return;
    }
    
    if (selectedQuest) {
        // if there is a selected quest, update it
        console.log("Updating quest:", selectedQuest.quest_id, { title, description });
        fetch(`/api/quests/${selectedQuest.quest_id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, description })
        })
        .then(response => response.json())
        .then(data => {
            console.log("Quest updated:", data);
            switchToViewMode();
            loadQuests(); // Refresh AFTER the update completes
        })
        .catch(error => {
            console.error("Error updating quest:", error);
        });
    } else {
        // if there is no selected quest, create a new one
        fetch("/api/quests", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, description, user_id: userId })
        })
        .then(response => response.json())
        .then(data => {
            console.log("Quest created:", data);
            switchToViewMode();
            loadQuests(); // Refresh AFTER the create completes
        })
        .catch(error => {
            console.error("Error creating quest:", error);
        });
    }

});

// Load quests when page loads
loadQuests();
