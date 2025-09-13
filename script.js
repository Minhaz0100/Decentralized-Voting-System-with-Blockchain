document.addEventListener('DOMContentLoaded', () => {
    const authContainer = document.getElementById('auth-container');
    const votingContainer = document.getElementById('voting-container');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const candidatesList = document.getElementById('candidates-list');
    const welcomeUser = document.getElementById('welcome-user');
    const logoutBtn = document.getElementById('logout-btn');
    const loginMessage = document.getElementById('login-message');
    const registerMessage = document.getElementById('register-message');
    const votingMessage = document.getElementById('voting-message');

    // Check session status on page load (simple check)
    // A more robust solution would involve a dedicated PHP script
    fetch('check_session.php')
        .then(response => response.json())
        .then(data => {
            if (data.status === 'logged_in') {
                showVotingPage(data.username, data.is_voted);
            }
        });

    // Handle Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);

        fetch('login.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.text())
        .then(text => {
            loginMessage.textContent = text;
            if (text.includes("successful")) {
                showVotingPage(username, false); // Simplified, a real app would return is_voted from PHP
            }
        });
    });

    // Handle Registration
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;

        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);

        fetch('register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.text())
        .then(text => {
            registerMessage.textContent = text;
        });
    });

    // Show Voting Page
    function showVotingPage(username, isVoted) {
        authContainer.style.display = 'none';
        votingContainer.style.display = 'block';
        welcomeUser.textContent = username;
        fetchCandidates(isVoted);
    }

    // Fetch Candidates and display
    function fetchCandidates(isVoted) {
        candidatesList.innerHTML = '';
        fetch('get_candidates.php')
            .then(response => response.json())
            .then(candidates => {
                candidates.forEach(candidate => {
                    const candidateDiv = document.createElement('div');
                    candidateDiv.className = 'candidate';
                    candidateDiv.innerHTML = `
                        <span class="candidate-name">${candidate.name}</span>
                        ${isVoted ? `<span class="vote-count">${candidate.votes} Votes</span>` : `<button class="vote-btn" data-id="${candidate.id}">Vote</button>`}
                    `;
                    candidatesList.appendChild(candidateDiv);
                });
                if (isVoted) {
                    votingMessage.textContent = "You have already voted! Here are the results.";
                } else {
                    votingMessage.textContent = "Click on a candidate to vote.";
                    addVoteListeners();
                }
            });
    }

    // Add Vote Listeners
    function addVoteListeners() {
        document.querySelectorAll('.vote-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const candidateId = e.target.dataset.id;
                const formData = new FormData();
                formData.append('candidate_id', candidateId);

                fetch('vote.php', {
                    method: 'POST',
                    body: formData
                })
                .then(response => response.text())
                .then(text => {
                    votingMessage.textContent = text;
                    if (text.includes("successful")) {
                        // After voting, refresh with results
                        fetchCandidates(true);
                    }
                });
            });
        });
    }

    // Handle Logout
    logoutBtn.addEventListener('click', () => {
        // A real logout would clear the server-side session
        fetch('logout.php')
            .then(() => {
                window.location.reload();
            });
    });
});