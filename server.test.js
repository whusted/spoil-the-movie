const request = require('supertest');
const express = require('express');

const app = express();

app.use(express.json());

const mockOpenAI = {
    chat: {
        completions: {
            create: jest.fn()
        }
    }
};

jest.mock('openai', () => {
    return jest.fn().mockImplementation(() => mockOpenAI);
});

jest.mock('dotenv', () => ({
    config: jest.fn()
}));

process.env.OPENAI_API_KEY = 'test-key';

const cors = require('cors');
const path = require('path');

app.use(cors());
app.use(express.static('.'));

async function generateSpoiler(movieTitle) {
    const OpenAI = require('openai');
    const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
    });
    
    try {
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{
                role: "system",
                content: "You are a movie spoiler bot. Give only the core spoiler in 1-2 sentences. No setup, no context, no fluff - just the pure spoiler that ruins the movie."
            }, {
                role: "user",
                content: `Spoil the movie "${movieTitle}" for me. Tell me all the major twists, surprises, deaths, and the ending. Focus on the parts that would ruin the experience if someone knew them beforehand.`
            }],
            max_tokens: 50,
            temperature: 0.7
        });

        return completion.choices[0].message.content.trim();
    } catch (error) {
        console.error('OpenAI API error:', error);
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

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

describe('Spoiler API', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/spoiler', () => {
        it('should return spoiler for valid movie title', async () => {
            const mockSpoiler = 'Bruce Willis is dead the whole time.';
            mockOpenAI.chat.completions.create.mockResolvedValue({
                choices: [{ message: { content: mockSpoiler } }]
            });

            const response = await request(app)
                .post('/api/spoiler')
                .send({ movieTitle: 'The Sixth Sense' });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                spoiler: mockSpoiler,
                movieTitle: 'The Sixth Sense'
            });
            expect(mockOpenAI.chat.completions.create).toHaveBeenCalledWith({
                model: "gpt-4o-mini",
                messages: [{
                    role: "system",
                    content: "You are a movie spoiler bot. Give only the core spoiler in 1-2 sentences. No setup, no context, no fluff - just the pure spoiler that ruins the movie."
                }, {
                    role: "user",
                    content: 'Spoil the movie "The Sixth Sense" for me. Tell me all the major twists, surprises, deaths, and the ending. Focus on the parts that would ruin the experience if someone knew them beforehand.'
                }],
                max_tokens: 50,
                temperature: 0.7
            });
        });

        it('should trim whitespace from movie title', async () => {
            const mockSpoiler = 'Tyler Durden is the narrator.';
            mockOpenAI.chat.completions.create.mockResolvedValue({
                choices: [{ message: { content: mockSpoiler } }]
            });

            const response = await request(app)
                .post('/api/spoiler')
                .send({ movieTitle: '  Fight Club  ' });

            expect(response.status).toBe(200);
            expect(response.body.movieTitle).toBe('Fight Club');
        });

        it('should return 400 for missing movie title', async () => {
            const response = await request(app)
                .post('/api/spoiler')
                .send({});

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Please provide a valid movie title');
        });

        it('should return 400 for empty movie title', async () => {
            const response = await request(app)
                .post('/api/spoiler')
                .send({ movieTitle: '' });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Please provide a valid movie title');
        });

        it('should return 400 for non-string movie title', async () => {
            const response = await request(app)
                .post('/api/spoiler')
                .send({ movieTitle: 123 });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Please provide a valid movie title');
        });

        it('should handle OpenAI API errors gracefully', async () => {
            mockOpenAI.chat.completions.create.mockRejectedValue(new Error('API Error'));

            const response = await request(app)
                .post('/api/spoiler')
                .send({ movieTitle: 'Test Movie' });

            expect(response.status).toBe(200);
            expect(response.body.spoiler).toContain('Sorry, I couldn\'t generate spoilers');
        });

        it('should return 500 when API key is not configured', async () => {
            const originalKey = process.env.OPENAI_API_KEY;
            delete process.env.OPENAI_API_KEY;

            const response = await request(app)
                .post('/api/spoiler')
                .send({ movieTitle: 'Test Movie' });

            expect(response.status).toBe(500);
            expect(response.body.error).toBe('OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.');

            process.env.OPENAI_API_KEY = originalKey;
        });
    });
});

module.exports = app;