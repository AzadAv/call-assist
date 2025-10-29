import React, { useState } from 'react'
import "./AddGpt.css"
import { Button } from "@mui/material";
import Navbar from '../Navbar/Navbar';

const API_KEY ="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";

function AddGpt(fileIds) {
    

  const [GptName,GptNameHandler] = useState("NameExample");
  const [GptInstructions,GptInstructionsHandler] = useState("Example Instructions");
  const [file, setFile] = useState(null);

   const [assistant, setAssistant] = useState(null);
  const [error, setError] = useState(null);

  const createAssistant = async () => {
    try {
      const response = await fetch('https://api.openai.com/v1/assistants', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          "OpenAI-Beta": "assistants=v2",
        },
        body: JSON.stringify({
          name: 'React Custom GPT',
          instructions: 'You are a helpful assistant that answers React-related questions.',
          model: 'gpt-4', // or 'gpt-3.5-turbo'
          tools: [{ type: "file_search" }], // ✅ required for file_ids
          file_ids: file, // ✅ associate files with assistant
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error.message);
      }

      const data = await response.json();
      setAssistant(data);
    } catch (err) {
      setError(err.message);
      console.error('Error creating assistant:', err);
    }
  };


  const handleChange = (e) => {
    setFile(e.target.files[0]);
    console.log("Selected file:", e.target.files[0]);
  };

  const handleUpload = () => {
    if (!file) {
      alert("No file selected");
      return;
    }

    // You can now use this file, e.g., upload to OpenAI or backend
    console.log("Uploading:", file);
  };

  return (<div className='gpt-box'>
    <Navbar/>
    <div className="add-gpt">
        
        <div className="left-cntiner">
         
          {/* <div className='plus'>תוסיף GPT</div> */}
          <div className="input-box">
            <label>שם</label>
            <input placeholder="תבחר שם לפעולה"></input>
          </div>
          <div className="input-box">
            <label>תיאור</label>
            <input placeholder="תוסיף תיאור קצר"></input>
          </div>
          <div className="input-box">
            <label>הוראות</label>
            <textarea placeholder="מה הGPT הזה עושה?" type="text"></textarea>
          </div>
          <div className="input-box">
            <label>משפטים להתחיל שיחה</label>
            <input placeholder=""></input>
          </div>
          <div className="input-box">
            <label>ידע</label>
            <p>שיחה עם הGPT שלך...</p>
             <input type="file" onChange={handleChange} />
            <Button size="medium" variant="contained" color="success"
            onClick={handleUpload}>
              הוסף קובץ
            </Button>
          </div>
          <Button size="large" variant="outlined" onClick={createAssistant}>
            צור פעולה חדשה
          </Button>
        </div>

         {/* <button onClick={createAssistant}>Create New GPT</button> */}
      {assistant && (
        <div>
          <h4>Assistant Created!</h4>
          <pre>{JSON.stringify(assistant, null, 2)}</pre>
        </div>
      )}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        {/* <div className="right-cntiner">
          <div className="question-container">
            <input placeholder="תתחיל לבנות את הGPT שלך"></input>
          </div>
        </div> */}
      </div>
      </div>
  )
}

export default AddGpt