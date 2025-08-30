const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const axios = require('axios');
require('dotenv').config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
// This is the ID for a default voice from ElevenLabs (e.g., "Rachel").
// You can find other voice IDs on the ElevenLabs website.
const ELEVENLABS_VOICE_ID = '21m00Tcm4TlvDq8ikWAM'; 

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  win.loadFile('index.html');
};

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Handle the 'ask-question' event from the renderer process
ipcMain.handle('ask-question', async (event, question) => {
  try {
    // 1. Get text response from OpenAI
    console.log('Asking OpenAI...');
    const openAIResponse = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: question }],
      },
      {
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const textResponse = openAIResponse.data.choices[0].message.content;
    console.log('Received response from OpenAI:', textResponse);

    // 2. Get audio from ElevenLabs
    console.log('Getting audio from ElevenLabs...');
    const elevenLabsResponse = await axios.post(
      `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
      {
        text: textResponse,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5,
        },
      },
      {
        headers: {
          'Accept': 'audio/mpeg',
          'xi-api-key': ELEVENLABS_API_KEY,
          'Content-Type': 'application/json',
        },
        responseType: 'arraybuffer', // Important to get audio data
      }
    );
    
    console.log('Audio received.');
    return {
      text: textResponse,
      audio: Buffer.from(elevenLabsResponse.data, 'binary'),
    };
  } catch (error) {
    console.error('Error in API call:', error.response ? error.response.data : error.message);
    return { error: 'Failed to get a response.' };
  }
});