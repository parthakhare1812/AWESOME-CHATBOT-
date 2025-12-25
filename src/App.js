import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

function App() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Reference for auto-scrolling
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat, loading]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", text: input };
    setChat(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:8000/chat", { message: input });
      setChat(prev => [...prev, { role: "bot", text: res.data.reply }]);
    } catch (err) {
      setChat(prev => [...prev, { role: "bot", text: "**Error:** System offline. Please check backend." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h2 style={{ margin: 0 }}>🚀 AI Knowledge Assistant</h2>
        <p style={{ fontSize: '12px', opacity: 0.8 }}>Powered by Groq & Llama 3</p>
      </header>

      <div style={styles.chatBox}>
        {chat.map((m, i) => (
          <div key={i} style={m.role === 'user' ? styles.userRow : styles.botRow}>
            <div style={m.role === 'user' ? styles.userBubble : styles.botBubble}>
              <ReactMarkdown>{m.text}</ReactMarkdown>
            </div>
          </div>
        ))}
        {loading && (
          <div style={styles.botRow}>
            <div style={styles.typingIndicator}>AI is thinking...</div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div style={styles.inputArea}>
        <input 
          style={styles.input}
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask about company policies..."
        />
        <button onClick={sendMessage} style={styles.button}>Send</button>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', flexDirection: 'column', height: '90vh', maxWidth: '800px', margin: '20px auto', fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', border: '1px solid #e0e0e0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: '#fff' },
  header: { padding: '20px', backgroundColor: '#202123', color: 'white', borderTopLeftRadius: '12px', borderTopRightRadius: '12px', textAlign: 'center' },
  chatBox: { flex: 1, overflowY: 'auto', padding: '20px', backgroundColor: '#f7f7f8' },
  userRow: { display: 'flex', justifyContent: 'flex-end', marginBottom: '15px' },
  botRow: { display: 'flex', justifyContent: 'flex-start', marginBottom: '15px' },
  userBubble: { maxWidth: '70%', padding: '12px 16px', borderRadius: '18px 18px 0px 18px', backgroundColor: '#007bff', color: 'white', fontSize: '15px' },
  botBubble: { maxWidth: '70%', padding: '12px 16px', borderRadius: '18px 18px 18px 0px', backgroundColor: '#ffffff', color: '#333', fontSize: '15px', border: '1px solid #dee2e6' },
  typingIndicator: { fontStyle: 'italic', color: '#888', fontSize: '14px' },
  inputArea: { display: 'flex', padding: '20px', borderTop: '1px solid #e0e0e0' },
  input: { flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none', fontSize: '16px' },
  button: { marginLeft: '10px', padding: '0 20px', borderRadius: '8px', border: 'none', backgroundColor: '#007bff', color: 'white', fontWeight: 'bold', cursor: 'pointer' }
};

export default App;