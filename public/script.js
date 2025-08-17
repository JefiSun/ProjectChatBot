document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    
    // Make sure to use the correct address for your backend server
    const API_URL = 'http://localhost:3000/api/chat';

    // To maintain the context of the conversation for the AI model
    let conversationHistory = [];

    /**
     * Adds a message to the chatbox UI.
     * @param {string} content The text content of the message.
     * @param {string} role The role of the sender ('user' or 'bot').
     * @returns {HTMLElement} The created message element.
     */
    function addMessageToChatbox(content, role) {
        const messageDiv = document.createElement('div');
        // You can add more styling or structure here
        messageDiv.className = `message ${role}-message`;
        messageDiv.textContent = content;
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight; // Auto-scroll to the bottom
        return messageDiv;
    }

    chatForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        // Add user's message to UI and history
        addMessageToChatbox(userMessage, 'user');
        conversationHistory.push({ role: 'user', content: userMessage });
        userInput.value = '';
        userInput.focus();

        // Show a temporary "Thinking..." message
        const botMessageElement = addMessageToChatbox('Thinking...', 'bot');

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    // Send the entire conversation history to the backend
                    messages: conversationHistory,
                }),
            });

            if (!response.ok) {
                // If the server responds with an error, show an error and roll back history
                conversationHistory.pop();
                botMessageElement.textContent = 'Failed to get response from server.';
                return;
            }

            const data = await response.json();

            if (data && data.result) {
                const botResponse = data.result;
                // Replace "Thinking..." with the actual response
                botMessageElement.textContent = botResponse;
                // Add bot's response to history. The Gemini API uses 'model' for the assistant's role.
                conversationHistory.push({ role: 'model', content: botResponse });
            } else {
                // If the response is OK but doesn't contain a result, roll back history
                conversationHistory.pop();
                botMessageElement.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            // If there's a network error, roll back history
            conversationHistory.pop();
            console.error('Error fetching chat response:', error);
            botMessageElement.textContent = 'Failed to get response from server.';
        }
    });
});
