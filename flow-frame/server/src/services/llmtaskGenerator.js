const { v4: uuidv4 } = require("uuid");
const fetch = (...args) => import("node-fetch").then(mod => mod.default(...args));

function preprocessPrompt(prompt) {
  return prompt.length < 10
    ? `Build a feature for: ${prompt}`
    : `Implement functionality for: ${prompt}`;
}

async function generateSprintStructure(userPrompt) {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY not found. Server error. Please try again later.');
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
      messages: [
        {
          role: "user",
          content: `
You're a senior software engineer planning sprint tasks for an epic.

Based on the epic: "${cleanedPrompt}",

Generate 2-4 sprints. For each sprint, generate 2-4 features. Each feature can span multiple sprints if it's too large.

For features that span multiple sprints, break them down into smaller, sprint-specific tasks.

A feature can appear in multiple sprints with different tasks in each sprint. Each task will be linked to its feature and sprint using the feature ID and sprint ID, so the same feature ID can appear across multiple sprints.

Return JSON in this format:

[
  {
    "sprintTitle": "string",
    "sprintDescription": "string",
    "features": [
      {
        "featureTitle": "string",
        "featureDescription": "string",
        "priority": "low" | "medium" | "high",
        "sprintSpecificTasks": [
          {
            "title": "string",
            "description": "string",
            "priority": "low" | "medium" | "high",
            "estimatedHours": number
          }
        ]
      }
    ]
  }
]

Guidelines:
- If a feature is too large for one sprint, include that feature in multiple sprints and create sprint-specific tasks
- Each sprint should have 2-4 features
- Each feature should have 2-4 tasks for that specific sprint
- Tasks should be concrete and actionable
- Estimated hours should be realistic (1-8 hours per task)
- A feature can appear in multiple sprints with different tasks in each sprint. Each task will be linked to its feature and sprint using the feature ID and sprint ID, so the same feature ID can appear across multiple sprints.

Task Guidelines:
- Assume the project is already set up with all necessary frameworks, libraries, and project structure
- Make task titles very specific and actionable (e.g., "Create User model with Mongoose schema", "Implement JWT authentication middleware", "Add React Router navigation to header component")
- Write detailed descriptions that explain exactly what the developer needs to do
- Include specific library/framework details when applicable (e.g., "Use bcrypt for password hashing", "Implement with React Hook Form for validation", "Use Express.js middleware for CORS")
- Break down complex tasks into smaller, manageable pieces
- Include file paths, component names, or specific functions to create/modify
- Mention any dependencies, imports, or configurations needed
- Specify expected inputs/outputs or API endpoints when relevant
- Focus on implementing features, not setting up the project structure
- Avoid using URLs in task titles - mention library names without URLs (e.g., "Use Faker.js for mock data" instead of "https://faker.js/ generated mock data")
- Use lowercase priority values: "low", "medium", "high" (not "Low", "Medium", "High")

Do NOT add any extra text. Just the raw JSON array.`
        }
      ]
    })
  });

  const data = await response.json();
  const rawReply = data.choices?.[0]?.message?.content;

  try {
    // Clean the response to handle special characters
    let cleanedReply = rawReply
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();
    
    let sprintsFromLLM;
    try {
      sprintsFromLLM = JSON.parse(cleanedReply);
    } catch (parseError) {
      console.log("Initial JSON parse failed, attempting to fix common issues...");
      
      
      let fixedReply = cleanedReply;
      
      // Fix unescaped forward slashes in URLs
      fixedReply = fixedReply.replace(/(https?:\/\/[^"]*)/g, (match) => {
        return match.replace(/\//g, '\\/');
      });

      fixedReply = fixedReply.replace(/\\/g, '\\\\');
      fixedReply = fixedReply.replace(/\n/g, '\\n');
      fixedReply = fixedReply.replace(/\r/g, '\\r');
      fixedReply = fixedReply.replace(/\t/g, '\\t');
      
      try {
        sprintsFromLLM = JSON.parse(fixedReply);
      } catch (secondError) {
        console.error("JSON parse failed after fixes:", secondError);
        console.log("Raw reply:\n", rawReply);
        throw new Error('Failed to parse LLM response. Server error. Please try again later.');
      }
    }

    const sprints = {};
    const features = {};
    const tasks = {};

    const baseDate = new Date();

    for (let sprintIndex = 0; sprintIndex < sprintsFromLLM.length; sprintIndex++) {
      const sprintData = sprintsFromLLM[sprintIndex];
      const sprintId = uuidv4();
      const featureIds = [];

      const sprintStartDate = new Date(baseDate);
      sprintStartDate.setDate(sprintStartDate.getDate() + sprintIndex * 14);
      
      const sprintEndDate = new Date(sprintStartDate);
      sprintEndDate.setDate(sprintEndDate.getDate() + 13); // 2-week sprint (14 days inclusive)

      for (const featureData of sprintData.features) {
        const featureId = uuidv4();
        const taskIds = [];

        for (const task of featureData.sprintSpecificTasks) {
          const taskId = uuidv4();
          tasks[taskId] = {
            id: taskId,
            title: task.title,
            description: task.description,
            estimatedHours: task.estimatedHours || 2,
            assignee: null,
            priority: task.priority || "Medium",
            status: "todo",
            featureId,
            sprintId
          };
          taskIds.push(taskId);
        }

        features[featureId] = {
          id: featureId,
          title: featureData.featureTitle,
          description: featureData.featureDescription,
          priority: featureData.priority || "Medium",
          taskIds,
        };

        featureIds.push(featureId);
      }

      sprints[sprintId] = {
        id: sprintId,
        title: sprintData.sprintTitle || `Sprint ${sprintIndex + 1}`,
        description: sprintData.sprintDescription || `Generated from: "${userPrompt}"`,
        featureIds,
        startDate: sprintStartDate.toISOString().split('T')[0],
        endDate: sprintEndDate.toISOString().split('T')[0]
      };
    }

    return {
      sprints,
      features,
      tasks
    };
  } catch (err) {
    console.error("JSON parse failed:\n", err);
    console.log("Raw reply:\n", rawReply);
    throw new Error('Failed to parse LLM response. Server error. Please try again later.');
  }
}

module.exports = { generateSprintStructure };
