import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { RunnableSequence } from '@langchain/core/runnables';

let pineconeClient = null;
let vectorStore = null;
let embeddings = null;
let llm = null;

const initializeEmbeddings = () => {
  try {
    embeddings = new GoogleGenerativeAIEmbeddings({
      model: "embedding-001",
      apiKey: process.env.GOOGLE_AI_API_KEY,
      taskType: "RETRIEVAL_DOCUMENT",
    });
    
    console.log("Embeddings initialized");
    return embeddings;
  } catch (error) {
    console.error("Failed to initialize embeddings:", error.message);
    throw error;
  }
};

const initializeLLM = () => {
  try {
    llm = new ChatGoogleGenerativeAI({
      model: "gemini-pro",
      apiKey: process.env.GOOGLE_AI_API_KEY,
      temperature: 0.2,
      maxOutputTokens: 1024, 
      topK: 40,
      topP: 0.95,
    });
    
    console.log("LLM initialized");
    return llm;
  } catch (error) {
    console.error("Failed to initialize LLM:", error.message);
    throw error;
  }
};

const initializeVectorStore = async () => {
  try {
    if (!pineconeClient) {
      pineconeClient = new Pinecone({ 
        apiKey: process.env.PINECONE_API_KEY 
      });
    }

    if (!embeddings) {
      embeddings = initializeEmbeddings();
    }

    const indexName = process.env.PINECONE_INDEX_NAME || 'docs-index';
    const index = pineconeClient.Index(indexName);

    vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
      pineconeIndex: index,
      namespace: "documents"
    });

    console.log("Vector store initialized");
    return { embeddings, vectorStore };
  } catch (error) {
    console.error("Failed to initialize vector store:", error.message);
    throw error;
  }
};

const getVectorStore = () => {
  if (!vectorStore) {
    throw new Error("Vector store not initialized. Call initializeVectorStore() first.");
  }
  return vectorStore;
};

const getPineconeClient = () => {
  if (!pineconeClient) {
    throw new Error("Pinecone client not initialized. Call initializeVectorStore() first.");
  }
  return pineconeClient;
};

const getRetrieverWithFilter = (workspaceId) => {
  const currentVectorStore = getVectorStore();
  
  return currentVectorStore.asRetriever({
    k: 5,
    filter: { 
      workspaceId: { $eq: workspaceId } 
    },
    scoreThreshold: 0.7,
  });
};

const getAnswer = async (question, workspaceId) => {
  try {
    if (!llm) {
      llm = initializeLLM();
    }
    const retriever = getRetrieverWithFilter(workspaceId);
    
    const relevantDocs = await retriever.getRelevantDocuments(question);
    
    let context = relevantDocs.map(doc => doc.pageContent).join('\n\n');
    const maxContextLength = 8000; 
    if (context.length > maxContextLength) {
      context = context.substring(0, maxContextLength) + "... [context truncated]";
    }
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      You are a helpful AI assistant for a knowledge management platform.
      Answer the user's question based ONLY on the following context.
      If the answer isn't in the context, politely say so without mentioning the context.
      
      Context: {context}
      
      Question: {question}
      
      Provide a helpful and concise answer:
    `);
    
    const chain = RunnableSequence.from([
      {
        context: () => context,
        question: (input) => input.question
      },
      prompt,
      llm,
      new StringOutputParser()
    ]);
    
    const answer = await chain.invoke({ question });
    
    return {
      success: true,
      answer: answer,
      sourceDocuments: relevantDocs.slice(0, 3).map(doc => ({
        content: doc.pageContent.substring(0, 200) + '...', // Preview
        metadata: doc.metadata
      }))
    };    
  } catch (error) {
    console.error("Error in getAnswer:", error);
    throw new Error(`Failed to generate answer: ${error.message}`);
  }
};

const getAnswerStream = async (question, workspaceId) => {
  try {
    if (!llm) {
      llm = initializeLLM();
    }

    const retriever = getRetrieverWithFilter(workspaceId);
    
    const relevantDocs = await retriever.getRelevantDocuments(question);
    
    let context = relevantDocs.map(doc => doc.pageContent).join('\n\n');
    const maxContextLength = 8000;
    if (context.length > maxContextLength) {
      context = context.substring(0, maxContextLength) + "... [context truncated]";
    }
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      You are a helpful AI assistant for a knowledge management platform.
      Answer the user's question based ONLY on the following context.
      If the answer isn't in the context, politely say so without mentioning the context.
      
      Context: {context}
      
      Question: {question}
      
      Provide a helpful and concise answer:
    `);
    
    const chain = RunnableSequence.from([
      {
        context: () => context,
        question: (input) => input.question
      },
      prompt,
      llm,
      new StringOutputParser()
    ]);

    const stream = await chain.stream({ question });
    return {
      success: true,
      stream: stream,
      sourceDocuments: relevantDocs.slice(0, 3).map(doc => ({
        content: doc.pageContent.substring(0, 200) + '...',
        metadata: doc.metadata
      }))
    };
    
  } catch (error) {
    console.error("Error in getAnswerStream:", error);
    throw new Error(`Failed to generate stream: ${error.message}`);
  }
};

const initializeAI = async () => {
  try {
    await initializeVectorStore();
    initializeLLM();
    console.log("All AI components initialized");
    return true;
  } catch (error) {
    console.error("Failed to initialize AI components:", error);
    throw error;
  }
};

export { 
  initializeEmbeddings, 
  initializeLLM, 
  initializeVectorStore, 
  initializeAI,
  getRetrieverWithFilter, 
  getVectorStore, 
  getPineconeClient,
  getAnswer,
  getAnswerStream  
};