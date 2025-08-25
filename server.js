require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

async function generateSpoiler(movieTitle) {
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{
                role: "system",
                content: "You are a movie spoiler bot. If you are not 100% certain the movie exists and you know the plot, respond with exactly 'Movie not found'. Do NOT guess or make up spoilers. If you know the movie, give ONLY the main spoiler in one short sentence. Be extremely brief."
            }, {
                role: "user",
                content: `Spoil the movie "${movieTitle}" for me. Tell me all the major twists, surprises, deaths, and the ending. Focus on the parts that would ruin the experience if someone knew them beforehand.`
            }],
            max_tokens: 60,
            temperature: 0.7
        });

        console.log('OpenAI Response:', JSON.stringify(completion, null, 2));
        console.log('Content:', completion.choices[0].message.content);
        console.log('Finish Reason:', completion.choices[0].finish_reason);

        return completion.choices[0].message.content.trim();
    } catch (error) {
        console.error('OpenAI API error:', error);
        
        // Fallback response if API fails
        return `Sorry, I couldn't generate spoilers for "${movieTitle}" right now. The AI service is temporarily unavailable. Please try again later!`;
    }
}

app.post('/api/spoiler', async (req, res) => {
    const { movieTitle } = req.body;
    
    if (!movieTitle || typeof movieTitle !== 'string') {
        return res.status(400).json({ 
            error: 'Please provide a valid movie title' 
        });
    }

    if (!process.env.OPENAI_API_KEY) {
        return res.status(500).json({
            error: 'OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.'
        });
    }
    
    try {
        const spoiler = await generateSpoiler(movieTitle.trim());
        
        res.json({ 
            spoiler: spoiler,
            movieTitle: movieTitle.trim()
        });
    } catch (error) {
        console.error('Error generating spoiler:', error);
        res.status(500).json({
            error: 'Failed to generate spoiler. Please try again.'
        });
    }
});

app.get('/spoil', (req, res) => {
    const movieTitle = req.query.title;
    
    if (!movieTitle) {
        return res.sendFile(path.join(__dirname, 'index.html'));
    }
    
    // Send the main app with the title pre-filled
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🎬 Spoil the Movie server running on http://localhost:${PORT}`);
    console.log('Warning: This app will ruin movies for you. Use responsibly! 😈');
    
    if (!process.env.OPENAI_API_KEY) {
        console.log('⚠️  Warning: OPENAI_API_KEY environment variable not set!');
        console.log('   Set it with: export OPENAI_API_KEY=your_api_key_here');
    }
});