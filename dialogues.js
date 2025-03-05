import { appState } from './app.js';

// Dialog generation using LLM
export async function getDialogue(character, location, dialogueType, optionIndex = 0) {
    try {
        // Get character's memories about this location
        const locationMemory = character.memories.find(m => m.locationId === location.id) || { interactions: [] };
        
        // Use LLM to generate dialogue (uses the chat API from LLM-calls)
        const memories = locationMemory.interactions.map((int, idx) => 
            `${idx + 1}. You chose: "${int.option}" and they responded: "${int.response}"`
        ).join('\n');
        
        const memoryText = memories ? 
            `Previous interactions at ${location.name}:\n${memories}` : 
            `This is your first time at ${location.name} with ${character.name}.`;
        
        const systemPrompt = `You are ${character.name}, a character in a dating simulation. 
            You are on a date at ${location.name} (${location.description}).
            Your personality: ${character.bio}
            ${memoryText}
            
            Generate a JSON response with the following format:
            {
                "text": "Your dialogue text here",
                "options": [
                    {"text": "Option 1 for the user to select", "response": "Your response if they choose this option"},
                    {"text": "Option 2 for the user to select", "response": "Your response if they choose this option"},
                    {"text": "Option 3 for the user to select", "response": "Your response if they choose this option"}
                ]
            }
            
            Keep your dialogue text natural, flirty, and in character. If this is a return visit, reference past interactions.`;
        
        let userPrompt;
        
        if (dialogueType === 'initial') {
            userPrompt = `I just arrived at ${location.name} for our first date. What do you say to me?`;
        } else if (dialogueType === 'return') {
            userPrompt = `I just arrived at ${location.name} for another date with you. Acknowledge that we've been here before.`;
        } else if (dialogueType === 'next') {
            // Get the previous options and response
            const previousOptions = characterDialogues[dialogueType]?.options || [];
            const previousOption = previousOptions[optionIndex] || { text: "Something nice", response: "That's interesting" };
            
            userPrompt = `I just chose the option: "${previousOption.text}" and you responded with: "${previousOption.response}". What do you say next?`;
        }
        
        // Using the conversation history approach from llm-calls
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: systemPrompt
                },
                {
                    role: "user", 
                    content: userPrompt
                }
            ],
            json: true
        });
        
        // Parse the response from the LLM
        const responseData = JSON.parse(completion.content);
        
        return responseData;
    } catch (error) {
        console.error("Error generating dialogue:", error);
        
        // Fallback to predefined dialogues
        return getFallbackDialogue(character, location, dialogueType, optionIndex);
    }
}

// Fallback predefined dialogues in case LLM fails
export const characterDialogues = {
    'initial': {
        text: "Hi there! I'm so glad you could make it today. This place has such a great vibe, don't you think?",
        options: [
            { 
                text: "You look even better than your profile picture!", 
                response: "Oh, thank you! That's so sweet of you to say. I was actually a bit nervous about meeting you."
            },
            { 
                text: "I've been looking forward to meeting you all day.", 
                response: "Really? That makes two of us then! I've been excited about our date too."
            },
            { 
                text: "This place has great reviews online.", 
                response: "You did your research! I'm impressed. I heard their specialty drinks are amazing."
            }
        ]
    },
    'return': {
        text: "It's so nice to see you again! I was just thinking about our last time here. Ready for round two?",
        options: [
            { 
                text: "I couldn't stop thinking about our last date.", 
                response: "That's really sweet! I've been thinking about it too. I'm glad we decided to come back."
            },
            { 
                text: "You look even more stunning than last time.", 
                response: "You certainly know how to make someone blush! Thank you for the compliment."
            },
            { 
                text: "Let's try something different this time.", 
                response: "I love your sense of adventure! What did you have in mind?"
            }
        ]
    },
    'next': {
        text: "So tell me more about you. What do you enjoy doing in your free time?",
        options: [
            { 
                text: "I love outdoor activities like hiking and camping.", 
                response: "That sounds amazing! I enjoy being in nature too. Maybe we could plan an outdoor adventure together sometime."
            },
            { 
                text: "I'm a bit of a homebody. Movies, books, and good food are my jam.", 
                response: "Nothing wrong with that! Cozy nights in can be the best. What's your favorite genre of books or movies?"
            },
            { 
                text: "I'm really into creative pursuits like art and music.", 
                response: "That's fascinating! I've always admired creative people. What kind of art or music do you create?"
            }
        ]
    }
};

function getFallbackDialogue(character, location, dialogueType, optionIndex) {
    // Simple fallback in case the LLM fails
    const baseDialogue = characterDialogues[dialogueType] || characterDialogues['initial'];
    
    // Customize it a bit for the character and location
    const customText = baseDialogue.text
        .replace('this place', location.name)
        .replace('Hi there', `Hi, I'm ${character.name}`);
    
    return {
        text: customText,
        options: baseDialogue.options
    };
}

