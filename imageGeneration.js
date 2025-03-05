export async function imageGen({ prompt, seed = 1000, aspect_ratio = "1:1", width, height }) {
    try {
        // This is a placeholder for the actual websim.imageGen
        // In real usage, this will be replaced by the actual function provided by llm-calls
        
        // Use the llm-calls version if available (during actual running of the app)
        if (typeof websim !== 'undefined' && websim.imageGen) {
            const params = { prompt, seed };
            
            if (width && height) {
                params.width = width;
                params.height = height;
            } else {
                params.aspect_ratio = aspect_ratio;
            }
            
            return await websim.imageGen(params);
        }
        
        // For development or if websim is not available, return a placeholder
        console.warn('Using placeholder image generation');
        return {
            url: `https://placehold.co/400x400?text=${encodeURIComponent(prompt.substring(0, 20))}`
        };
    } catch (error) {
        console.error('Image generation failed:', error);
        throw error;
    }
}

