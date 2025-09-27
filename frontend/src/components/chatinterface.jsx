// import { useState, useRef, useEffect } from 'react';
// import { useSelector } from 'react-redux';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { Send, Bot, User } from 'lucide-react';
// import { selectCurrentUser } from '@/features/auth/authSlice';
// import { sendMessage } from '@/features/ai-chat/aiChatThunks';

// const ChatInterface = ({ workspaceId }) => {
//   const [input, setInput] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const messagesEndRef = useRef(null);
//   const user = useSelector(selectCurrentUser);
//   const messages = useSelector(state => state.aiChat.messages);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!input.trim() || isLoading) return;

//     setIsLoading(true);
//     try {
//       await dispatch(sendMessage({ 
//         workspaceId, 
//         message: input 
//       })).unwrap();
//       setInput('');
//     } catch (error) {
//       console.error('Failed to send message:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <Card className="h-full flex flex-col">
//       <CardHeader>
//         <CardTitle>AI Assistant</CardTitle>
//       </CardHeader>
//       <CardContent className="flex-1 flex flex-col overflow-hidden">
//         <div className="flex-1 overflow-y-auto space-y-4 mb-4">
//           {messages.map((message, index) => (
//             <div
//               key={index}
//               className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
//             >
//               {message.role === 'assistant' && (
//                 <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
//                   <Bot className="h-5 w-5 text-primary" />
//                 </div>
//               )}
//               <div
//                 className={`max-w-[70%] rounded-lg px-4 py-2 ${
//                   message.role === 'user'
//                     ? 'bg-primary text-primary-foreground'
//                     : 'bg-muted'
//                 }`}
//               >
//                 <p className="text-sm">{message.content}</p>
//               </div>
//               {message.role === 'user' && (
//                 <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
//                   <User className="h-5 w-5" />
//                 </div>
//               )}
//             </div>
//           ))}
//           {isLoading && (
//             <div className="flex gap-3">
//               <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
//                 <Bot className="h-5 w-5 text-primary" />
//               </div>
//               <div className="bg-muted rounded-lg px-4 py-2">
//                 <div className="flex space-x-1">
//                   <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
//                   <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
//                   <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
//                 </div>
//               </div>
//             </div>
//           )}
//           <div ref={messagesEndRef} />
//         </div>

//         <form onSubmit={handleSubmit} className="flex gap-2">
//           <Input
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             placeholder="Ask a question about your documents..."
//             disabled={isLoading}
//             className="flex-1"
//           />
//           <Button type="submit" disabled={!input.trim() || isLoading} size="icon">
//             <Send className="h-4 w-4" />
//           </Button>
//         </form>
//       </CardContent>
//     </Card>
//   );
// };

// export default ChatInterface;

import React, { useState, useRef, useEffect } from "react";
import { FaPaperPlane } from "react-icons/fa";
import UploadZone from "./uploadzone";
import LoadingSpinner from "./feedback/loadingspinner";
import axios from "../api/axios";
import "../../chatinterface.css";

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    setMessages([...messages, { text: input, sender: "user" }]);
    setLoading(true);
    setInput("");
    try {
      const res = await axios.post("/aichat", { prompt: input });
      setMessages(msgs => [...msgs, { text: res.data.response, sender: "ai" }]);
    } catch {
      setMessages(msgs => [...msgs, { text: "Error: Could not get AI response.", sender: "ai" }]);
    }
    setLoading(false);
  };

  const handleInputKeyDown = e => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="chat-interface">
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.sender}`}>
            {msg.text}
          </div>
        ))}
        {loading && <LoadingSpinner />}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input-row">
        <UploadZone />
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Type your message..."
        />
        <button onClick={sendMessage}><FaPaperPlane /></button>
      </div>
    </div>
  );
};

export default ChatInterface;