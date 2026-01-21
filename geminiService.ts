
import { GoogleGenAI } from "@google/genai";
import { Goal, CheckIn } from "./types";

export const generateWeeklyReflections = async (
  goals: Goal[], 
  checkins: CheckIn[],
  stats: { planned: number; completed: number; percentage: number }
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Role: A gentle, supportive mentor for the I.M.A.G.E. (Intention, Movement, Awareness, Growth, Empathy) cohort.
    Task: Write a short, non-judgmental weekly reflection.
    Tone: Calm, reflective, supportive, and grounded. 
    Metrics for the week: 
    - Planned sessions: ${stats.planned}
    - Completed sessions: ${stats.completed}
    - Consistency: ${stats.percentage}%
    
    Intentions:
    ${goals.map(g => `- ${g.title} (${g.category}, ${g.frequencyPerWeek}x/week, ${g.duration}m each)`).join('\n')}

    User Reflections:
    ${checkins.map(c => `- Date: ${c.date}, Time spent: ${c.durationCompleted}m, Notes: ${c.notes || 'No notes'}`).join('\n')}
    
    Constraint: Do not use gamification language (no "streaks", "level up", "win"). Avoid harsh criticism.
    Focus on: The quality of the "movement" towards goals, even if the percentage is low. Emphasize self-compassion.
    
    Please provide a 2-paragraph summary.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "This week was a step in your journey. We look forward to your next movement.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Your movements this week have been noted. Peace to your journey.";
  }
};
