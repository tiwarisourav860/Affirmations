const affirmationTextEl = document.getElementById('affirmation-text');
const newAffirmationBtn = document.getElementById('new-affirmation-btn');
const authButtons = document.getElementById('auth-buttons');
const userNav = document.getElementById('user-nav');
const logoutBtn = document.getElementById('logout-btn');
const usernameDisplay = document.getElementById('username-display');
const adminPanel = document.getElementById('admin-panel');
const myAffirmationsForm = document.getElementById('affirmation-form');
const myAffirmationsList = document.getElementById('affirmations-list');
const preloadedQuotesList = document.getElementById('preloaded-quotes-list');
const quoteSearchInput = document.getElementById('quote-search-input');
const languageSelect = document.getElementById('language-select');

let allMyAffirmations = [];
let allPreloadedQuotes = [];

const API_BASE = 'http://127.0.0.1:8000/api/';

// Utility function to get CSRF token from cookie
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.startsWith(name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// Function to check user authentication status
async function checkAuthStatus() {
    try {
        const response = await fetch(API_BASE + 'status/');
        const data = await response.json();
        if (data.is_authenticated) {
            authButtons.style.display = 'none';
            userNav.style.display = 'flex';
            usernameDisplay.textContent = `Hello, ${data.username}`;
            adminPanel.style.display = 'block';
            fetchMyAffirmations();
            fetchLanguages();
        } else {
            authButtons.style.display = 'flex';
            userNav.style.display = 'none';
            adminPanel.style.display = 'none';
            fetchRandomQuote();
            fetchLanguages();
        }
    } catch (error) {
        console.error('Error checking auth status:', error);
    }
}

// Fetch all pre-loaded quotes based on language and search term
async function fetchPreloadedQuotes(language = '', searchTerm = '') {
    try {
        let url = API_BASE + 'preloaded-quotes/';
        const params = new URLSearchParams();
        if (language) {
            params.append('language', language);
        }
        if (searchTerm) {
            params.append('search', searchTerm);
        }
        url += '?' + params.toString();
        
        const response = await fetch(url);
        allPreloadedQuotes = await response.json();
        renderPreloadedQuotes(allPreloadedQuotes);
    } catch (error) {
        console.error('Error fetching pre-loaded quotes:', error);
    }
}

// Render pre-loaded quotes on the page
function renderPreloadedQuotes(quotes) {
    preloadedQuotesList.innerHTML = '';
    if (quotes.length === 0) {
        preloadedQuotesList.innerHTML = '<p>No quotes found for this selection.</p>';
        return;
    }
    quotes.forEach(quote => {
        const card = document.createElement('div');
        card.classList.add('quote-card');
        card.innerHTML = `
            <p>${quote.text}</p>
            <small>Language: ${quote.language}</small>
            <button class="add-btn" data-quote-id="${quote.id}">Add to My List</button>
        `;
        preloadedQuotesList.appendChild(card);
    });

    preloadedQuotesList.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', handleAddToMyList);
    });
}

async function handleAddToMyList(event) {
    const quoteId = event.target.dataset.quoteId;
    try {
        const response = await fetch(API_BASE + 'add-quote/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify({ quote_id: quoteId })
        });
        const data = await response.json();
        if (response.ok) {
            alert('Quote added to your list!');
            fetchMyAffirmations();
        } else {
            alert(data.error || 'Failed to add quote.');
        }
    } catch (error) {
        console.error('Error adding quote:', error);
    }
}

// Fetch and display a random quote for the generator
async function fetchRandomQuote() {
    try {
        const response = await fetch(API_BASE + 'random-quote/');
        const data = await response.json();
        affirmationTextEl.textContent = data.text;
    } catch (error) {
        affirmationTextEl.textContent = "Welcome to Daily Affirmations!";
        console.error('Error fetching random quote:', error);
    }
}

// Fetch user's personal affirmations
async function fetchMyAffirmations() {
    try {
        const response = await fetch(API_BASE + 'affirmations/');
        if (response.ok) {
            allMyAffirmations = await response.json();
            renderMyAffirmationsList();
        } else {
            adminPanel.style.display = 'none';
        }
    } catch (error) {
        console.error('Error fetching user affirmations:', error);
    }
}

// Render user's personal affirmations list
function renderMyAffirmationsList() {
    myAffirmationsList.innerHTML = '';
    if (allMyAffirmations.length === 0) {
        myAffirmationsList.innerHTML = '<p>You have no personal affirmations yet. Add some from the list above!</p>';
        return;
    }
    allMyAffirmations.forEach(aff => {
        const card = document.createElement('div');
        card.classList.add('quote-card');
        card.innerHTML = `
            <p>${aff.text}</p>
            <div class="quote-actions">
                <button onclick="editAffirmation(${aff.id}, \`${aff.text.replace(/`/g, "\\`")}\`)">Edit</button>
                <button onclick="deleteAffirmation(${aff.id})">Delete</button>
            </div>
        `;
        myAffirmationsList.appendChild(card);
    });
}

// Add or update a personal affirmation
async function addOrUpdateAffirmation(event) {
    event.preventDefault();
    const id = document.getElementById('affirmation-id').value;
    const text = document.getElementById('affirmation-input').value;
    const data = { text };
    let method = 'POST';
    let url = API_BASE + 'affirmations/';

    if (id) {
        method = 'PUT';
        url = `${url}${id}/`;
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            },
            body: JSON.stringify(data)
        });
        if (response.ok) {
            myAffirmationsForm.reset();
            document.getElementById('affirmation-id').value = '';
            document.getElementById('submit-btn').textContent = 'Add Affirmation';
            fetchMyAffirmations();
        } else {
            alert('Error: You must be logged in to do this.');
        }
    } catch (error) {
        console.error('Error adding/updating affirmation:', error);
    }
}

// Edit a personal affirmation
function editAffirmation(id, text) {
    document.getElementById('affirmation-id').value = id;
    document.getElementById('affirmation-input').value = text;
    document.getElementById('submit-btn').textContent = 'Update Affirmation';
    window.scrollTo({
        top: document.getElementById('admin-panel').offsetTop,
        behavior: 'smooth'
    });
}

// Delete a personal affirmation
async function deleteAffirmation(id) {
    try {
        const response = await fetch(`${API_BASE}affirmations/${id}/`, {
            method: 'DELETE',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            }
        });
        if (response.ok) {
            fetchMyAffirmations();
        } else {
            alert('Error: You must be logged in to do this.');
        }
    } catch (error) {
        console.error('Error deleting affirmation:', error);
    }
}

async function handleLogout() {
    try {
        const response = await fetch(API_BASE + 'logout/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken')
            }
        });
        if (response.ok) {
            window.location.href = '/';
        } else {
            alert('Logout failed.');
        }
    } catch (error) {
        console.error('Error during logout:', error);
    }
}

// Fetch and populate language dropdown
async function fetchLanguages() {
    try {
        const response = await fetch(API_BASE + 'languages/');
        const languages = await response.json();
        languageSelect.innerHTML = '';
        const allOption = document.createElement('option');
        allOption.value = '';
        allOption.textContent = 'All Languages';
        languageSelect.appendChild(allOption);
        languages.forEach(lang => {
            const option = document.createElement('option');
            option.value = lang;
            option.textContent = lang;
            languageSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error fetching languages:', error);
    }
}

// Event Listeners
newAffirmationBtn.addEventListener('click', fetchRandomQuote);
myAffirmationsForm.addEventListener('submit', addOrUpdateAffirmation);
logoutBtn.addEventListener('click', handleLogout);
languageSelect.addEventListener('change', (e) => {
    fetchPreloadedQuotes(e.target.value);
});
quoteSearchInput.addEventListener('input', (e) => {
    fetchPreloadedQuotes(languageSelect.value, e.target.value);
});

checkAuthStatus();