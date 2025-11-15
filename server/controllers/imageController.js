const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const Property = require('../models/properties');
require('dotenv').config();

const ai = new GoogleGenAI({
  apiKey: process.env.PICTRUE_API_KEY,
});

async function checkImage(propertyId) {


  try {
    const property = await Property.findById(propertyId);

    if (!property) {
       throw new Error('Property not found.');
    }

    const imagePaths = property.images || [];

    if (imagePaths.length === 0) {
         return { decision: 'rejected', reason: 'No images found for this property.' };
    }

    const imageParts = imagePaths.map((imgPath) => {
      const fullPath = path.join(__dirname, '..', imgPath.replace(/\\/g, '/')); // for Windows compatibility
      if (!fs.existsSync(fullPath)) {
        throw new Error(`Image not found at path: ${fullPath}`);
      }
      const buffer = fs.readFileSync(fullPath);
      return {
        inlineData: {
          mimeType: 'image/jpeg', // adjust if using PNG, etc.
          data: buffer.toString('base64'),
        },
      };
    });

    const prompt = `
Answer with only "Yes" or "No".
Are these images appropriate for listing on a real estate website (e.g., clearly showing the property, no irrelevant content, good quality)?
If not, please provide a short rejection reason.
`;

    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }, ...imageParts],
        },
      ],
    });

     const responseText = result.text?.trim() || "";

    if (!responseText) {
      return res.status(500).json({ error: 'No response from AI.' });
    }
    console.log("AI response:", responseText);
    
     const isApproved = responseText.toLowerCase().startsWith("yes");
    return {
      decision: isApproved ? 'accepted' : 'rejected',
      reason: responseText
    };

  } catch (err) {
    console.error("AI image check error:", err.message);
  return {
      decision: 'rejected',
      reason: `AI check failed: ${err.message}`
    };
  }
}

module.exports = {
  checkImage,
};
