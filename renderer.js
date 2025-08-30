const questionInput = document.getElementById('question-input');
const askButton = document.getElementById('ask-button');
const statusText = document.getElementById('status-text');

// Handle button click
askButton.addEventListener('click', async () => {
    const question = questionInput.value;
    if (!question) return;

    // Disable button and update status
    askButton.disabled = true;
    askButton.innerText = "Thinking...";
    statusText.innerText = `Thinking about: "${question}"`;

    try {
        const result = await window.api.askQuestion(question);

        if (result.error) {
            statusText.innerText = result.error;
        } else {
            // Display the text response
            statusText.innerText = result.text;
            
            // Play the audio response
            playAudio(result.audio);
        }

    } catch (error) {
        console.error('An error occurred:', error);
        statusText.innerText = 'An unexpected error occurred.';
    } finally {
        // Re-enable button
        askButton.disabled = false;
        askButton.innerText = "Ask";
        questionInput.value = "";
    }
});

// Function to play audio buffer
function playAudio(audioBuffer) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const blob = new Blob([audioBuffer], { type: 'audio/mpeg' });
    const url = URL.createObjectURL(blob);
    
    const audio = new Audio();
    audio.src = url;
    audio.play();
    
    audio.onended = () => {
      // Clean up the URL object to free memory
      URL.revokeObjectURL(url);
    };
}