import { imageGen } from './imageGeneration.js';
import { characterDialogues } from './dialogues.js';

// Main App State
const appState = {
    currentScreen: 'character-selection',
    selectedCharacter: null,
    selectedLocation: null,
    characters: [
        {
            id: 1,
            name: "Sophia",
            bio: "Creative artist who loves nature and deep conversations.",
            seed: 1001,
            memories: [],
            imageSrc: ''
        },
        {
            id: 2,
            name: "Ethan",
            bio: "Tech entrepreneur with a passion for hiking and craft beer.",
            seed: 1002,
            memories: [],
            imageSrc: ''
        },
        {
            id: 3,
            name: "Zoe",
            bio: "Marine biologist who enjoys surfing and playing guitar.",
            seed: 1003,
            memories: [],
            imageSrc: ''
        },
        {
            id: 4,
            name: "Alex",
            bio: "Chef and food blogger with a taste for adventure.",
            seed: 1004,
            memories: [],
            imageSrc: ''
        }
    ],
    locations: [
        {
            id: 1,
            name: "Beachside Cafe",
            description: "A relaxing cafe with ocean views and gentle sea breeze.",
            seed: 2001,
            imageSrc: ''
        },
        {
            id: 2,
            name: "Mountain Hiking Trail",
            description: "A scenic trail with breathtaking views of the valley.",
            seed: 2002,
            imageSrc: ''
        },
        {
            id: 3,
            name: "City Rooftop Bar",
            description: "An elegant bar with panoramic views of the city skyline.",
            seed: 2003,
            imageSrc: ''
        },
        {
            id: 4,
            name: "Botanical Garden",
            description: "A peaceful garden filled with exotic plants and flowers.",
            seed: 2004,
            imageSrc: ''
        }
    ],
    currentDialogue: '',
    currentOptions: [],
    dialogueHistory: []
};

// DOM Elements
const elementsToLoad = {};

// Initialize the app
async function initApp() {
    // Show loading screen
    document.getElementById('loading-screen').style.display = 'flex';
    
    // Get DOM elements
    elementsToLoad.mainScreen = document.getElementById('main-screen');
    elementsToLoad.characterSelection = document.getElementById('character-selection');
    elementsToLoad.locationSelection = document.getElementById('location-selection');
    elementsToLoad.dateScreen = document.getElementById('date-screen');
    elementsToLoad.charactersContainer = document.getElementById('characters-container');
    elementsToLoad.locationsContainer = document.getElementById('locations-container');
    elementsToLoad.characterName = document.getElementById('character-name');
    elementsToLoad.dialogueText = document.getElementById('dialogue-text');
    elementsToLoad.userOptions = document.getElementById('user-options');
    elementsToLoad.dateImage = document.getElementById('date-image');
    
    // Generate character images
    await Promise.all(appState.characters.map(async (character) => {
        try {
            character.imageSrc = await generateCharacterImage(character);
        } catch (error) {
            console.error(`Failed to generate image for ${character.name}:`, error);
            character.imageSrc = await generateFallbackImage(character.name);
        }
    }));
    
    // Generate location images
    await Promise.all(appState.locations.map(async (location) => {
        try {
            location.imageSrc = await generateLocationImage(location);
        } catch (error) {
            console.error(`Failed to generate image for ${location.name}:`, error);
            location.imageSrc = await generateFallbackImage(location.name);
        }
    }));
    
    // Render character selection
    renderCharacterSelection();
    
    // Add event listeners for back buttons
    document.querySelectorAll('.back-button').forEach(button => {
        button.addEventListener('click', handleBackButton);
    });
    
    // Hide loading screen and show main screen
    document.getElementById('loading-screen').style.display = 'none';
    elementsToLoad.mainScreen.classList.remove('hidden');
}

// Image Generation Functions
async function generateCharacterImage(character) {
    try {
        const result = await imageGen({
            prompt: `Portrait photo of ${character.name}, ${character.bio}, dating profile photo, shoulders up, happy expression`,
            seed: character.seed,
            aspect_ratio: "1:1"
        });
        return result.url;
    } catch (error) {
        throw error;
    }
}

async function generateLocationImage(location) {
    try {
        const result = await imageGen({
            prompt: `Beautiful view of ${location.name}, ${location.description}, romantic setting, no people`,
            seed: location.seed,
            aspect_ratio: "16:9"
        });
        return result.url;
    } catch (error) {
        throw error;
    }
}

async function generateDateImage(character, location) {
    try {
        const result = await imageGen({
            prompt: `${character.name} at ${location.name}, romantic date scene, ${location.description}, dating simulation`,
            seed: character.seed + location.seed,
            aspect_ratio: "16:9"
        });
        return result.url;
    } catch (error) {
        throw error;
    }
}

async function generateFallbackImage(name) {
    try {
        const result = await imageGen({
            prompt: `Simple icon representing ${name}, minimal style, soft colors`,
            seed: 9999,
            aspect_ratio: "1:1"
        });
        return result.url;
    } catch (error) {
        console.error("Even fallback image generation failed:", error);
        return ''; // Return empty string as last resort
    }
}

// Render Functions
function renderCharacterSelection() {
    elementsToLoad.charactersContainer.innerHTML = '';
    
    appState.characters.forEach(character => {
        const characterCard = document.createElement('div');
        characterCard.classList.add('character-card');
        characterCard.innerHTML = `
            <img class="character-image" src="${character.imageSrc}" alt="${character.name}" 
                 onerror="this.onerror=null; generateFallbackImageOnError(this, '${character.name}');">
            <div class="character-info">
                <div class="character-name">${character.name}</div>
                <div class="character-bio">${character.bio}</div>
            </div>
        `;
        characterCard.addEventListener('click', () => selectCharacter(character));
        elementsToLoad.charactersContainer.appendChild(characterCard);
    });
}

function renderLocationSelection() {
    elementsToLoad.locationsContainer.innerHTML = '';
    
    appState.locations.forEach(location => {
        const locationCard = document.createElement('div');
        locationCard.classList.add('location-card');
        locationCard.innerHTML = `
            <img class="location-image" src="${location.imageSrc}" alt="${location.name}"
                 onerror="this.onerror=null; generateFallbackImageOnError(this, '${location.name}');">
            <div class="location-info">
                <div class="location-name">${location.name}</div>
                <div class="location-description">${location.description}</div>
            </div>
        `;
        locationCard.addEventListener('click', () => selectLocation(location));
        elementsToLoad.locationsContainer.appendChild(locationCard);
    });
}

async function renderDateScreen() {
    try {
        // Generate date image
        const dateImageUrl = await generateDateImage(appState.selectedCharacter, appState.selectedLocation);
        elementsToLoad.dateImage.src = dateImageUrl;
        
        // Check if this location is in memories
        const hasVisitedBefore = appState.selectedCharacter.memories.some(
            memory => memory.locationId === appState.selectedLocation.id
        );
        
        // Get initial dialogue
        const dialogue = await getDialogue(
            appState.selectedCharacter, 
            appState.selectedLocation, 
            hasVisitedBefore ? 'return' : 'initial'
        );
        
        // Display dialogue and options
        elementsToLoad.characterName.textContent = appState.selectedCharacter.name;
        elementsToLoad.dialogueText.textContent = dialogue.text;
        
        // Store memory of visit
        if (!hasVisitedBefore) {
            appState.selectedCharacter.memories.push({
                locationId: appState.selectedLocation.id,
                locationName: appState.selectedLocation.name,
                interactions: []
            });
        }
        
        // Render options
        renderOptions(dialogue.options);
    } catch (error) {
        console.error("Error rendering date screen:", error);
        elementsToLoad.dialogueText.textContent = "Something went wrong with our date. Let's try again later.";
    }
}

function renderOptions(options) {
    elementsToLoad.userOptions.innerHTML = '';
    
    options.forEach((option, index) => {
        const button = document.createElement('button');
        button.classList.add('option-button');
        button.textContent = option.text;
        button.addEventListener('click', () => handleOptionClick(option, index));
        elementsToLoad.userOptions.appendChild(button);
    });
}

// Event Handlers
function selectCharacter(character) {
    appState.selectedCharacter = character;
    appState.currentScreen = 'location-selection';
    
    // Hide character selection and show location selection
    elementsToLoad.characterSelection.classList.add('hidden');
    elementsToLoad.locationSelection.classList.remove('hidden');
    
    renderLocationSelection();
}

async function selectLocation(location) {
    appState.selectedLocation = location;
    appState.currentScreen = 'date-screen';
    
    // Hide location selection and show date screen
    elementsToLoad.locationSelection.classList.add('hidden');
    elementsToLoad.dateScreen.classList.remove('hidden');
    
    await renderDateScreen();
}

async function handleOptionClick(option, index) {
    // Add to character's memory
    const memory = appState.selectedCharacter.memories.find(
        m => m.locationId === appState.selectedLocation.id
    );
    
    if (memory) {
        memory.interactions.push({
            option: option.text,
            response: option.response
        });
    }
    
    // Show response
    elementsToLoad.dialogueText.textContent = option.response;
    
    // After a delay, show next dialogue or options
    setTimeout(async () => {
        const nextDialogue = await getDialogue(
            appState.selectedCharacter,
            appState.selectedLocation,
            'next',
            index
        );
        
        elementsToLoad.dialogueText.textContent = nextDialogue.text;
        renderOptions(nextDialogue.options);
    }, 2000);
}

function handleBackButton() {
    if (appState.currentScreen === 'location-selection') {
        // Go back to character selection
        appState.currentScreen = 'character-selection';
        appState.selectedCharacter = null;
        
        elementsToLoad.locationSelection.classList.add('hidden');
        elementsToLoad.characterSelection.classList.remove('hidden');
    } else if (appState.currentScreen === 'date-screen') {
        // Go back to location selection
        appState.currentScreen = 'location-selection';
        appState.selectedLocation = null;
        
        elementsToLoad.dateScreen.classList.add('hidden');
        elementsToLoad.locationSelection.classList.remove('hidden');
    }
}

// Helper to handle image loading errors in the DOM
window.generateFallbackImageOnError = async function(imgElement, name) {
    try {
        const fallbackUrl = await generateFallbackImage(name);
        imgElement.src = fallbackUrl;
    } catch (error) {
        console.error("Failed to generate fallback image:", error);
    }
};

// Init the app when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);

// Export for dialogue module
export { appState };

