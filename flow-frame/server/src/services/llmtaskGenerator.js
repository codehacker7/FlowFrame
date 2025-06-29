const { v4: uuidv4 } = require("uuid");
const fetch = (...args) => import("node-fetch").then(mod => mod.default(...args));

function preprocessPrompt(prompt) {
  return prompt.length < 10
    ? `Build a feature for: ${prompt}`
    : `Implement functionality for: ${prompt}`;
}

async function generateSprintStructure(userPrompt,count = 3) {
  // Check if API key is available
  if (!process.env.OPENROUTER_API_KEY) {
    console.warn('OPENROUTER_API_KEY not found. Using fallback response.');
    return generateFallbackResponse(userPrompt, count);
  }

  const cleanedPrompt = preprocessPrompt(userPrompt);

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "meta-llama/llama-3.1-8b-instruct:free",
      messages: [{
        role: "user",
        content: `
You're a senior software engineer planning sprint tasks.

Based on the feature: "${cleanedPrompt}",

Generate 3–5 related features. For each feature, generate 2–4 technical development tasks.

Return JSON in this format:

[
  {
    "featureTitle": "string",
    "featureDescription": "string",
    "priority": "Low" | "Medium" | "High",
    "tasks": [
      {
        "title": "string",
        "description": "string",
        "priority": "Low" | "Medium" | "High",
        "estimatedHours": number
      }
    ]
  }
]

Do NOT add any extra text. Just the raw JSON array.`
      }]
    })
  });

  const data = await response.json();
  const rawReply = data.choices?.[0]?.message?.content;

  if (!rawReply) throw new Error("LLM response missing content");

  const cleaned = rawReply.replace(/```json/g, "").replace(/```/g, "").trim();
  const parsedFeatures = JSON.parse(cleaned);

  const sprints = {};
  const features = {};
  const tasks = {};

  for (let i = 0; i < count; i++) {
    const sprintId = uuidv4();
    const featureIds = [];

    // Calculate sprint dates (2-week sprints starting from today)
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + i * 14); // Start each sprint 2 weeks apart
    
    const startDate = new Date(baseDate);
    const endDate = new Date(baseDate);
    endDate.setDate(endDate.getDate() + 13); // 2-week sprint (14 days inclusive)

    parsedFeatures.forEach((featureData) => {
      const featureId = uuidv4();
      const taskIds = [];

      featureData.tasks.forEach((task) => {
        const taskId = uuidv4();
        tasks[taskId] = {
          id: taskId,
          title: task.title,
          description: task.description,
          estimatedHours: task.estimatedHours || 2,
          assignee: null,
          priority: task.priority || "Medium",
          status: "todo", // Add default status
          featureId,
          sprintId
        };
        taskIds.push(taskId);
      });

      features[featureId] = {
        id: featureId,
        title: featureData.featureTitle,
        description: featureData.featureDescription,
        priority: featureData.priority || "Medium",
        taskIds,
        sprintId
      };

      featureIds.push(featureId);
    });

    sprints[sprintId] = {
      id: sprintId,
      title: `Sprint ${i + 1}`,
      description: `Generated from: "${userPrompt}"`,
      featureIds,
      startDate: startDate.toISOString().split('T')[0], // Format as YYYY-MM-DD
      endDate: endDate.toISOString().split('T')[0] // Format as YYYY-MM-DD
    };
  }

  return { sprints, features, tasks };
}

// Fallback function when API key is not available
function generateFallbackResponse(userPrompt, count = 3) {
  const sprints = {};
  const features = {};
  const tasks = {};

  for (let i = 0; i < count; i++) {
    const sprintId = uuidv4();
    const featureIds = [];

    // Calculate sprint dates (2-week sprints starting from today)
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() + i * 14);
    
    const startDate = new Date(baseDate);
    const endDate = new Date(baseDate);
    endDate.setDate(endDate.getDate() + 13);

    // Generate 2 features per sprint
    for (let j = 0; j < 2; j++) {
      const featureId = uuidv4();
      const taskIds = [];

      // Generate 2-3 tasks per feature
      for (let k = 0; k < 2 + (j % 2); k++) {
        const taskId = uuidv4();
        tasks[taskId] = {
          id: taskId,
          title: `Task ${i * 4 + j * 2 + k + 1} for ${userPrompt.substring(0, 20)}...`,
          description: `Generated task based on: ${userPrompt}`,
          estimatedHours: 2 + (k % 3),
          assignee: null,
          priority: ["Low", "Medium", "High"][k % 3],
          status: "todo",
          featureId,
          sprintId
        };
        taskIds.push(taskId);
      }

      features[featureId] = {
        id: featureId,
        title: `Feature ${i * 2 + j + 1} for ${userPrompt.substring(0, 20)}...`,
        description: `Generated feature based on: ${userPrompt}`,
        priority: ["Low", "Medium", "High"][j % 3],
        taskIds,
        sprintId
      };

      featureIds.push(featureId);
    }

    sprints[sprintId] = {
      id: sprintId,
      title: `Sprint ${i + 1}`,
      description: `Generated from: "${userPrompt}"`,
      featureIds,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0]
    };
  }

  return { sprints, features, tasks };
}

module.exports = { generateSprintStructure };
