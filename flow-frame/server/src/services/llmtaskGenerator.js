const { v4: uuidv4 } = require("uuid");
const fetch = (...args) => import("node-fetch").then(mod => mod.default(...args));

function preprocessPrompt(prompt) {
  return prompt.length < 10
    ? `Build a feature for: ${prompt}`
    : `Implement functionality for: ${prompt}`;
}

async function generateSprintStructure(userPrompt,count = 3) {
//   const sprintId = uuidv4();
//   const cleanedPrompt = preprocessPrompt(userPrompt);


//   const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       model: "meta-llama/llama-3.1-8b-instruct:free",
//       messages: [
//         {
//           role: "user",
//           content: `
// You're a senior software engineer planning sprint tasks.

// Based on the feature: "${cleanedPrompt}",

// Generate 3–5 related features. For each feature, generate 2–4 technical development tasks.

// Return JSON in this format:

// [
//   {
//     "featureTitle": "string",
//     "featureDescription": "string",
//     "priority": "Low" | "Medium" | "High",
//     "tasks": [
//       {
//         "title": "string",
//         "description": "string",
//         "priority": "Low" | "Medium" | "High",
//         "estimatedHours": number
//       }
//     ]
//   }
// ]

// Do NOT add any extra text. Just the raw JSON array.`
//         }
//       ]
//     })
//   });

//   const data = await response.json();
//   const rawReply = data.choices?.[0]?.message?.content;
  

//   try {
//     const featuresFromLLM = JSON.parse(
//       rawReply.replace(/```json/g, "").replace(/```/g, "").trim()
//     );

//     const features = {};
//     const tasks = {};
//     const featureIds = [];

//     for (const featureData of featuresFromLLM) {
//       const featureId = uuidv4();
//       const taskIds = [];

//       for (const task of featureData.tasks) {
//         const taskId = uuidv4();
//         tasks[taskId] = {
//           id: taskId,
//           title: task.title,
//           description: task.description,
//           estimatedHours: task.estimatedHours || 2,
//           assignee: null,
//           priority: task.priority || "Medium",
//           featureId,
//           sprintId
//         };
//         taskIds.push(taskId);
//       }

//       features[featureId] = {
//         id: featureId,
//         title: featureData.featureTitle,
//         description: featureData.featureDescription,
//         priority: featureData.priority || "Medium",
//         taskIds
//       };

//       featureIds.push(featureId);
//     }

//     const sprint = {
//       id: sprintId,
//       title: "Sprint X",
//       description: `Generated from: "${userPrompt}"`,
//       featureIds
//     };

//     return {
//       sprints: { [sprintId]: sprint },
//       features,
//       tasks
//     };
//   } catch (err) {
//     console.error("JSON parse failed:\n", err);
//     console.log("Raw reply:\n", rawReply);
//     throw err;
//   }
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
      featureIds
    };
  }

  return { sprints, features, tasks };

}

module.exports = { generateSprintStructure };
