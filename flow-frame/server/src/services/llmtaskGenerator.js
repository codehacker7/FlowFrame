const { v4: uuidv4 } = require("uuid");
const Together = require("together-ai");
const fetch = (...args) => import("node-fetch").then(mod => mod.default(...args));

// Initialize Together AI client
const together = new Together({
  apiKey: "b1790793d629e6209ee825e097d867b891ece86eb5d9ada3c6ba65352333ebee"
});

// RAG service configuration
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || "http://localhost:8002";

/**
 * Upload documents to RAG service for semantic processing
 */
async function uploadDocumentsToRAG(attachments) {
  if (!attachments || attachments.length === 0) {
    return [];
  }

  const uploadResults = [];

  for (const attachment of attachments) {
    try {
      // For Node.js environment, we'll create a simple multipart form data
      let fileContent;
      let contentType = 'text/plain';
      
      if (attachment.content) {
        // If content is base64, decode it
        if (attachment.content.startsWith('data:')) {
          const [headerPart, base64Data] = attachment.content.split(',');
          const mimeMatch = headerPart.match(/data:([^;]+)/);
          if (mimeMatch) {
            contentType = mimeMatch[1];
          }
          fileContent = Buffer.from(base64Data, 'base64');
        } else {
          // Assume it's text content
          fileContent = Buffer.from(attachment.content, 'utf-8');
          contentType = attachment.type || 'text/plain';
        }
      } else {
        console.warn(`Attachment ${attachment.name} has no content, skipping upload to RAG`);
        continue;
      }

      // Create boundary for multipart form data
      const boundary = `----formdata-node-${Date.now()}`;
      
      // Build multipart form data manually
      const formParts = [];
      
      // Add file part
      formParts.push(`--${boundary}\r\n`);
      formParts.push(`Content-Disposition: form-data; name="file"; filename="${attachment.name}"\r\n`);
      formParts.push(`Content-Type: ${contentType}\r\n\r\n`);
      formParts.push(fileContent);
      formParts.push('\r\n');
      
      // Add collection_type part
      formParts.push(`--${boundary}\r\n`);
      formParts.push('Content-Disposition: form-data; name="collection_type"\r\n\r\n');
      formParts.push('documents\r\n');
      
      // Add description part
      formParts.push(`--${boundary}\r\n`);
      formParts.push('Content-Disposition: form-data; name="description"\r\n\r\n');
      formParts.push(`Document uploaded for epic generation: ${attachment.name}\r\n`);
      
      // Close boundary
      formParts.push(`--${boundary}--\r\n`);
      
      // Combine all parts
      const formData = Buffer.concat(
        formParts.map(part => Buffer.isBuffer(part) ? part : Buffer.from(part, 'utf8'))
      );

      const uploadResponse = await fetch(`${RAG_SERVICE_URL}/documents/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': formData.length
        },
        body: formData
      });

      if (uploadResponse.ok) {
        const result = await uploadResponse.json();
        uploadResults.push({
          filename: attachment.name,
          document_id: result.document_id,
          chunks_stored: result.chunks_stored,
          success: true
        });
        console.log(`Successfully uploaded ${attachment.name} to RAG service`);
      } else {
        const errorData = await uploadResponse.text();
        console.error(`Failed to upload ${attachment.name} to RAG service:`, errorData);
        uploadResults.push({
          filename: attachment.name,
          success: false,
          error: errorData
        });
      }
    } catch (error) {
      console.error(`Error uploading ${attachment.name} to RAG service:`, error.message);
      uploadResults.push({
        filename: attachment.name,
        success: false,
        error: error.message
      });
    }
  }

  return uploadResults;
}

/**
 * Get relevant context from RAG service using semantic search
 */
async function getRAGContext(query, maxContextLength = 4000) {
  try {
    const contextResponse = await fetch(`${RAG_SERVICE_URL}/search/context`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      body: JSON.stringify({
        query: query,
        max_context_length: maxContextLength,
        collection_types: ['documents'] // Focus on uploaded documents
      })
    });

    if (contextResponse.ok) {
      const contextData = await contextResponse.json();
      console.log(`Retrieved RAG context: ${contextData.context_length} chars from ${contextData.sources_used} sources`);
      return {
        success: true,
        context: contextData.context,
        contextLength: contextData.context_length,
        sourcesUsed: contextData.sources_used,
        totalResults: contextData.total_results
      };
    } else {
      const errorText = await contextResponse.text();
      console.error('Failed to retrieve context from RAG service:', errorText);
      return {
        success: false,
        error: errorText
      };
    }
  } catch (error) {
    console.error('Error retrieving context from RAG service:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Check if RAG service is available
 */
async function checkRAGServiceHealth() {
  try {
    const healthResponse = await fetch(`${RAG_SERVICE_URL}/health`, {
      method: 'GET',
      timeout: 5000 // 5 second timeout
    });
    return healthResponse.ok;
  } catch (error) {
    console.warn('RAG service health check failed:', error.message);
    return false;
  }
}

async function getEmbedding(text) {
  const EMBED_SERVER_URL = process.env.EMBED_SERVER_URL || "http://127.0.0.1:5005/embed";
  const res = await fetch(EMBED_SERVER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ texts: [text] })
  });

  if (!res.ok) {
    throw new Error("Failed to get embedding from local server");
  }

  const embeddings = await res.json();
  return embeddings[0];
}

function cosineSimilarity(vecA, vecB) {
  const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dot / (magA * magB);
}

function preprocessPrompt(prompt) {
  return prompt.length < 10
    ? `Build a feature for: ${prompt}`
    : `Implement functionality for: ${prompt}`;
}

async function generateSprintStructure(userPrompt, attachments = []) {
  const cleanedPrompt = preprocessPrompt(userPrompt);
  let documentContext = '';
  let contextSourceInfo = '';

  // Check if RAG service is available and we have attachments
  const ragAvailable = await checkRAGServiceHealth();
  
  if (ragAvailable && attachments && attachments.length > 0) {
    console.log('RAG service available, processing documents with semantic search...');
    
    try {
      // Upload documents to RAG service
      const uploadResults = await uploadDocumentsToRAG(attachments);
      const successfulUploads = uploadResults.filter(r => r.success);
      
      if (successfulUploads.length > 0) {
        console.log(`Successfully uploaded ${successfulUploads.length}/${attachments.length} documents to RAG service`);
        
        // Get relevant context using semantic search
        const ragContext = await getRAGContext(cleanedPrompt, 3000); // Leave room for other prompt content
        
        if (ragContext.success && ragContext.context) {
          documentContext = ragContext.context;
          contextSourceInfo = `\n\nThis epic incorporates relevant information from ${ragContext.sourcesUsed} document sources (${ragContext.contextLength} characters of context).`;
          console.log('Using RAG-generated context for LLM prompt');
        } else {
          console.warn('RAG context retrieval failed, falling back to direct document concatenation');
          // Fallback to original method
          documentContext = attachments.map((attachment, index) => {
            if (attachment.content) {
              return `\n\nDocument ${index + 1}: ${attachment.name}\nContent: ${attachment.content}`;
            }
            return '';
          }).join('');
        }
      } else {
        console.warn('No documents successfully uploaded to RAG service, falling back to direct concatenation');
        // Fallback to original method
        documentContext = attachments.map((attachment, index) => {
          if (attachment.content) {
            return `\n\nDocument ${index + 1}: ${attachment.name}\nContent: ${attachment.content}`;
          }
          return '';
        }).join('');
      }
    } catch (error) {
      console.error('Error in RAG processing, falling back to direct document concatenation:', error.message);
      // Fallback to original method
      documentContext = attachments.map((attachment, index) => {
        if (attachment.content) {
          return `\n\nDocument ${index + 1}: ${attachment.name}\nContent: ${attachment.content}`;
        }
        return '';
      }).join('');
    }
  } else {
    if (!ragAvailable) {
      console.log('RAG service not available, using direct document concatenation');
    }
    
    // Use original method for direct document concatenation
    if (attachments && attachments.length > 0) {
      documentContext = attachments.map((attachment, index) => {
        if (attachment.content) {
          return `\n\nDocument ${index + 1}: ${attachment.name}\nContent: ${attachment.content}`;
        }
        return '';
      }).join('');
    }
  }

  // Build the message content
  let messageContent = `You're a senior software engineer planning sprint tasks for an epic.

Based on the epic: "${cleanedPrompt}"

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
- Consider the context from attached documents when generating tasks and features

Do NOT add any extra text. Just the raw JSON array.`;

  // Add document context to the message
  if (documentContext) {
    messageContent += documentContext;
  }

  // Add context source information if using RAG
  if (contextSourceInfo) {
    messageContent += contextSourceInfo;
  }

  const messages = [
    {
      role: "user",
      content: messageContent
    }
  ];

  try {
    const response = await together.chat.completions.create({
      messages: messages,
      model: "meta-llama/Llama-3.3-70B-Instruct-Turbo-Free",
      max_tokens: 4000,
      temperature: 0.7,
      stream: false
    });

    const rawReply = response.choices?.[0]?.message?.content;

  if (!rawReply) {
      throw new Error('No response content from Together AI API');
  }

  try {
    let cleanedReply = rawReply.replace(/```json/g, "").replace(/```/g, "").trim();
    let sprintsFromLLM = JSON.parse(cleanedReply);

    const sprints = {};
    const features = {};
    const tasks = {};
    const seenEmbeddings = [];
    const baseDate = new Date();

    for (let sprintIndex = 0; sprintIndex < sprintsFromLLM.length; sprintIndex++) {
      const sprintData = sprintsFromLLM[sprintIndex];
      const sprintId = uuidv4();
      const featureIds = [];

      const sprintStartDate = new Date(baseDate);
      sprintStartDate.setDate(sprintStartDate.getDate() + sprintIndex * 14);
      const sprintEndDate = new Date(sprintStartDate);
      sprintEndDate.setDate(sprintEndDate.getDate() + 13);

      for (const featureData of sprintData.features) {
        const featureId = uuidv4();
        const taskIds = [];

        for (const task of featureData.sprintSpecificTasks) {
            try {
          const taskEmbedding = await getEmbedding(task.title);
          const isSimilar = seenEmbeddings.some(existing =>
            cosineSimilarity(taskEmbedding, existing.embedding) > 0.9
          );
          if (isSimilar) {
            console.warn(`Skipped semantically similar task: "${task.title}"`);
            continue;
          }

          seenEmbeddings.push({ title: task.title, embedding: taskEmbedding });
            } catch (embedError) {
              console.warn(`Failed to get embedding for task: "${task.title}", continuing without similarity check`);
            }

          const taskId = uuidv4();
          tasks[taskId] = {
            id: taskId,
            title: task.title,
            description: task.description,
            estimatedHours: task.estimatedHours || 2,
            assignee: null,
            priority: (task.priority || "medium").toLowerCase(),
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
          priority: (featureData.priority || "medium").toLowerCase(),
          taskIds,
        };
        featureIds.push(featureId);
      }

      sprints[sprintId] = {
        id: sprintId,
        title: sprintData.sprintTitle || `Sprint ${sprintIndex + 1}`,
        description: sprintData.sprintDescription || `Generated from: "${userPrompt}"`,
        featureIds,
        startDate: sprintStartDate,
        endDate: sprintEndDate,
        state: 'future'
      };
    }

    return { sprints, features, tasks };
  } catch (err) {
    console.error("JSON parse failed:\n", err);
    console.log("Raw reply:\n", rawReply);
    throw new Error('Failed to parse LLM response. Server error. Please try again later.');
    }
  } catch (error) {
    console.error('Together AI API Error:', error);
    throw new Error(`Together AI API error: ${error.message}`);
  }
}

module.exports = { generateSprintStructure };
