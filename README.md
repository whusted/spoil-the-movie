# 🎬 Spoil the Movie

A single-page web application that uses ChatGPT to generate comprehensive movie spoilers. Enter any movie title and get AI-generated spoilers that focus on plot twists, surprises, and endings.

## Features

- Clean, responsive single-page interface
- Real-time AI-generated movie spoilers using OpenAI's GPT-3.5
- Focus on plot twists, surprises, and non-obvious story elements
- Loading animations and error handling
- Mobile-friendly design

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up your OpenAI API key:**
   - Copy `.env.example` to `.env` and add your API key:
     ```bash
     cp .env.example .env
     # Edit .env and replace with your actual API key
     ```

3. **Run the application:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   - Navigate to `http://localhost:3000`
   - Enter a movie title and get spoiled!

## How it Works

The app sends movie titles to OpenAI's ChatGPT API with a specialized prompt that instructs it to:
- Reveal all major plot twists and surprises
- Focus on non-obvious story elements
- Include character deaths and ending details
- Skip basic plot setup and jump straight to spoilers

## Warning

This app will completely ruin movies for you. Use responsibly! 😈

## API Usage

The backend provides a single endpoint:

**POST** `/api/spoiler`
```json
{
  "movieTitle": "The Sixth Sense"
}
```

Returns:
```json
{
  "spoiler": "Malcolm is dead the entire time...",
  "movieTitle": "The Sixth Sense"
}
```