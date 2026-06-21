import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { carbonData, habitData, type } = await req.json();

    // Build prompt based on data
    let prompt = "";

    if (type === 'insights') {
      prompt = `You are an AI sustainability assistant. Analyze this user's carbon footprint data and provide personalized insights.

Carbon Data (last 7 days average):
- Daily car travel: ${carbonData.avgCarKm || 0} km
- AC usage: ${carbonData.avgAcHours || 0} hours/day
- Public transport: ${carbonData.avgBusKm || 0} km
- Plastic items: ${carbonData.avgPlastic || 0} items/day
- Food type: ${carbonData.foodType || 'mixed'}
- Total daily emission: ${carbonData.avgEmission || 0} kg CO₂

Habit Data:
- Average habits completed per day: ${habitData.avgHabits || 0}/6
- Most common habit: ${habitData.topHabit || 'N/A'}
- Current streak: ${habitData.streak || 0} days

Provide 3 concise, actionable recommendations in JSON format:
[
  {
    "title": "Short title",
    "content": "Detailed explanation with specific number (e.g., 'reduce AC by 2 hours to save 365 kg CO₂/year')",
    "category": "transport|energy|food|waste",
    "impactScore": 1-10
  }
]

Focus on realistic, impactful changes. Include specific numbers when possible.`;
    } else if (type === 'carbon-twin') {
      prompt = `You are an AI sustainability predictor. Based on the user's current habits, predict their annual carbon footprint and suggest scenarios.

Current Data:
- Average daily emission: ${carbonData.avgEmission || 0} kg CO₂
- Current annual projection: ${carbonData.annualProjection || 0} kg CO₂
- Top emission sources: ${carbonData.topSources || 'N/A'}

Generate scenarios in JSON format:
[
  {
    "name": "Scenario Name",
    "description": "Brief description",
    "changePercent": number (e.g., -25 for 25% reduction),
    "actions": ["action1", "action2"],
    "annualImpact": number (kg CO₂ saved)
  }
]

Include: Current Path (0%), Moderate (-25%), Ambitious (-50%), and Eco Champion (-65%) scenarios.`;
    }

    // Call Gemini API
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');

    if (!geminiApiKey) {
      // Return mock insights if no API key
      const mockInsights = [
        {
          title: "Optimize AC Usage",
          content: `Your AC runs ${carbonData.avgAcHours || 4} hours daily. Reducing by 2 hours could save approximately 365 kg CO₂ annually.`,
          category: "energy",
          impactScore: 8
        },
        {
          title: "Switch to Public Transport",
          content: `Consider using public transport 3 days a week. This could reduce your transport emissions by ${(carbonData.avgCarKm * 0.3 * 365 * 0.21).toFixed(0)} kg CO₂ per year.`,
          category: "transport",
          impactScore: 7
        },
        {
          title: "Reduce Single-Use Plastic",
          content: `You use ${carbonData.avgPlastic || 3} plastic items daily. Switching to reusables could save ${(carbonData.avgPlastic * 0.1 * 365).toFixed(0)} kg CO₂ annually.`,
          category: "waste",
          impactScore: 5
        }
      ];

      return new Response(JSON.stringify({ insights: mockInsights }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    // Parse JSON from response
    const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
    let insights = [];

    if (jsonMatch) {
      try {
        insights = JSON.parse(jsonMatch[0]);
      } catch {
        console.error("Failed to parse JSON from Gemini response");
      }
    }

    return new Response(JSON.stringify({ insights }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({
      error: "Failed to generate insights",
      insights: []
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
