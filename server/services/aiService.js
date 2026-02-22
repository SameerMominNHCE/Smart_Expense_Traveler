const OpenAI = require('openai');
const logger = require('../utils/logger');

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const generateItinerary = async ({ destination, days, budget, interests, travelType }) => {
  try {
    const openai = getOpenAIClient();
    const interestsList = interests.length > 0 ? interests.join(', ') : 'general sightseeing';

    const prompt = `Create a detailed ${days}-day travel itinerary for ${destination}.
Travel type: ${travelType}
Total budget: $${budget} USD
Interests: ${interestsList}

Return a JSON array with exactly ${days} objects. Each object must have:
- day (number)
- date (string like "Day 1")
- activities (array of objects with: time, title, description, location, estimatedCost, category, duration, tips)

Make it realistic, specific to the destination, and within budget. Return ONLY the JSON array, no extra text.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are an expert travel planner. Always respond with valid JSON only, no markdown or extra text.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const content = response.choices[0].message.content.trim();
    const itinerary = JSON.parse(content);
    return itinerary;
  } catch (err) {
    logger.error(`OpenAI itinerary error: ${err.message}`);
    // Return a mock itinerary if OpenAI fails
    return generateMockItinerary(destination, days, budget);
  }
};

const getTravelRecommendations = async ({ destination, interests, budget, duration }) => {
  try {
    const openai = getOpenAIClient();
    const prompt = `Give travel recommendations for ${destination}.
Budget: $${budget}, Duration: ${duration} days, Interests: ${interests?.join(', ')}
Return JSON with: topAttractions (array), bestRestaurants (array), localTips (array), bestTimeToVisit (string), estimatedDailyCost (number)`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a travel expert. Respond with valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return JSON.parse(response.choices[0].message.content.trim());
  } catch (err) {
    logger.error(`OpenAI recommendations error: ${err.message}`);
    return { error: 'Unable to generate recommendations', message: err.message };
  }
};

const generatePackingList = async ({ destination, duration, travelType, interests }) => {
  try {
    const openai = getOpenAIClient();
    const prompt = `Create a packing list for a ${duration}-day trip to ${destination}.
Travel type: ${travelType}, Activities: ${interests?.join(', ')}
Return JSON with categories: essentials, clothing, toiletries, electronics, documents, specific (destination-specific items).
Each category is an array of strings.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a travel expert. Respond with valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    return JSON.parse(response.choices[0].message.content.trim());
  } catch (err) {
    logger.error(`OpenAI packing list error: ${err.message}`);
    return { error: 'Unable to generate packing list' };
  }
};

const optimizeBudget = async ({ destination, budget, days, travelType }) => {
  try {
    const openai = getOpenAIClient();
    const prompt = `Create a budget breakdown for a ${days}-day trip to ${destination}.
Total budget: $${budget}, Travel type: ${travelType}
Return JSON with: accommodation (amount, tips), food (amount, tips), transport (amount, tips), activities (amount, tips), shopping (amount, tips), emergency (amount), dailyBudget (number), savingTips (array of strings)`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: 'You are a budget travel expert. Respond with valid JSON only.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    return JSON.parse(response.choices[0].message.content.trim());
  } catch (err) {
    logger.error(`OpenAI budget optimization error: ${err.message}`);
    return { error: 'Unable to optimize budget' };
  }
};

const generateMockItinerary = (destination, days, budget) => {
  const dailyBudget = Math.floor(budget / days);
  return Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    date: `Day ${i + 1}`,
    activities: [
      {
        time: '09:00',
        title: `Morning exploration of ${destination}`,
        description: `Start your day with a walk through the main attractions of ${destination}.`,
        location: `${destination} City Center`,
        estimatedCost: Math.floor(dailyBudget * 0.1),
        category: 'sightseeing',
        duration: '2 hours',
        tips: 'Wear comfortable shoes and bring water.',
      },
      {
        time: '12:00',
        title: 'Local Lunch Experience',
        description: `Try authentic local cuisine at a popular restaurant in ${destination}.`,
        location: 'Local Restaurant',
        estimatedCost: Math.floor(dailyBudget * 0.2),
        category: 'food',
        duration: '1.5 hours',
        tips: 'Ask locals for their recommendations.',
      },
      {
        time: '14:00',
        title: 'Cultural Landmark Visit',
        description: `Explore a famous cultural site in ${destination}.`,
        location: `${destination} Historic District`,
        estimatedCost: Math.floor(dailyBudget * 0.15),
        category: 'culture',
        duration: '3 hours',
        tips: 'Book tickets in advance to avoid queues.',
      },
      {
        time: '19:00',
        title: 'Evening Dining',
        description: `Enjoy dinner at a rooftop restaurant with views of ${destination}.`,
        location: 'City Viewpoint Restaurant',
        estimatedCost: Math.floor(dailyBudget * 0.25),
        category: 'food',
        duration: '2 hours',
        tips: 'Make a reservation for the best tables.',
      },
    ],
  }));
};

module.exports = { generateItinerary, getTravelRecommendations, generatePackingList, optimizeBudget };
