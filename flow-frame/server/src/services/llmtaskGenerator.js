const { v4: uuidv4 } = require("uuid");
const fetch = (...args) => import("node-fetch").then(mod => mod.default(...args));

function preprocessPrompt(prompt) {
  return prompt.length < 10
    ? `Build a feature for: ${prompt}`
    : `Implement functionality for: ${prompt}`;
}

async function generateSprintStructure(userPrompt, count = 3) {
  const sprints = {};
  const features = {};
  const tasks = {};
  const cleanedPrompt = preprocessPrompt(userPrompt);

  const usedFeatureTitles = new Set();
  const usedTaskTitles = new Set();

  for (let i = 0; i < count; i++) {
    const sprintId = uuidv4();
    const featureIds = [];

    // Construct exclusion note from previous sprints
    const prevFeatureList = [...usedFeatureTitles].join(", ") || "None";
    const prevTaskList = [...usedTaskTitles].join(", ") || "None";
    const contextNote = `Avoid repeating features: [${prevFeatureList}] and tasks: [${prevTaskList}]`;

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

Based on the feature: "${cleanedPrompt}"

This is Sprint ${i + 1}. ${contextNote}.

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

Do NOT add any extra text. Just the raw JSON array.
`
        }]
      })
    });

    const data = await response.json();
    const rawReply = data.choices?.[0]?.message?.content;

    if (!rawReply) throw new Error("LLM response missing content");

    const cleaned = rawReply.replace(/```json/g, "").replace(/```/g, "").trim();
    const parsedFeatures = JSON.parse(cleaned);

    parsedFeatures.forEach((featureData) => {
      // Skip feature if it's already been used
      if (usedFeatureTitles.has(featureData.featureTitle)) return;

      const featureId = uuidv4();
      const taskIds = [];

      featureData.tasks.forEach((task) => {
        if (usedTaskTitles.has(task.title)) return;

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
        usedTaskTitles.add(task.title);
        taskIds.push(taskId);
      });

      if (taskIds.length === 0) return;

      features[featureId] = {
        id: featureId,
        title: featureData.featureTitle,
        description: featureData.featureDescription,
        priority: featureData.priority || "Medium",
        taskIds,
      };

      usedFeatureTitles.add(featureData.featureTitle);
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

module.exports = { generateSprintStructure };


