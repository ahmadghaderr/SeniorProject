const Property = require('../models/properties');
require('dotenv').config();
const { GoogleGenAI  } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
async function reviewPropertyListing(title, description, price, propertySize, city, bedrooms, bathrooms, type) {
  const combinedText = `
You are a content reviewer. Given the property listing below:
Please review the listing below based ONLY on the provided information.
Focus on clarity, relevance, and appropriateness and basic logic. 
Only reject if the listing has major issues (e.g., a tiny apartment shouldn't have 20 bathrooms, or the price shouldn't be absurdly high unless justified). 
Do not reject just for missing extra fields like number of rooms or location — only evaluate what is given.
Be lenient and aim to approve unless there's a serious reason not to.

Title: "${title}"
Description: "${description}"
Price: "${price}"
Size: "${propertySize}"
Location: "${city}"
Bedrooms: "${bedrooms}"
Bathrooms: "${bathrooms}"
Property Type: "${type}"

Reply ONLY with "approve" or "reject"  followed by a short explanation.

`;

  console.log('Combined text for review:', combinedText);
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: combinedText,
    });
    console.log('Gemini 2.0 Flash response:', response.text);
    const textReview = response.text;
    console.log('Text review:', textReview);
    if (textReview.toLowerCase().includes('reject')) {
      return { decision: 'reject', reason: textReview };
    }

    return { decision: 'approve', reason: textReview };

   } catch (err) {
    console.error('Gemini 2.0 Flash error:', err);
    return { decision: 'reject', reason: 'AI review failed or listing is invalid.' };
  }
}

const reviewProperty = async (req, res) => {
  try {
    const propertyId = req.params.id;
    const property = await Property.findById(propertyId);
    console.log('Property ID:', propertyId);
    console.log('Property:', property);
    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const { propertyName, propertyDescription, price, propertySize } = property;

    if (!propertyName || !propertyDescription || !price || !propertySize) {
      throw new Error('Invalid property data for review.');
    }

    const textReview = await reviewPropertyListing(propertyName, propertyDescription, price,propertySize);
    const { decision, reason } = textReview;
    ;

    if (decision === 'approve') {
      property.approvalStatus = 'approved';
      property.rejectionReason = '';
    } else if (decision === 'reject') {
      property.approvalStatus = 'rejected';
      property.rejectionReason = reason;
    }
    await property.save();

    res.status(200).json({
      status: property.approvalStatus,
      details: {
        textReview: {
          decision,
          reason,
        },
      },
    });
  } catch (err) {
    console.error('Review error:', err);
    res.status(500).json({ error: 'Review failed' });
  }
};
module.exports = {
  reviewProperty,
  reviewPropertyListing, // <-- add this line
};
