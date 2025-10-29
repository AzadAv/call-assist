import React, { useState } from "react";
import "./AddAssistant.css";
import Navbar from "../Navbar/Navbar";
import { TextField, Button } from "@mui/material";
function AddAssistant() {
  const [swithcer, switchHandler] = useState(true);
  const [status, setStatus] = useState("");
  const [assistantId, setAssistantId] = useState(null);
  const [fileName, setFileName] = useState("");
  const [MyFile, MyFileHandler] = useState();

  const [assistantName,assistantNameHandler] = useState('');
  // const [assistantDesc,assistantDescHandler] = useState('');
  const [assistantInst,assistantInstHandler] = useState('');

  const OPENAI_API_KEY =
    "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";

  const uploadFile = async (file) => {
    setStatus("Uploading file...");
    const formData = new FormData();
    formData.append("file", file);
    formData.append("purpose", "assistants");

    const response = await fetch("https://api.openai.com/v1/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);
    return data.id;
  };

  const createVectorStore = async (fileId) => {
    setStatus("Creating vector store...");
    const response = await fetch("https://api.openai.com/v1/vector_stores", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
        "OpenAI-Beta": "assistants=v2",
      },
      body: JSON.stringify({ file_ids: [fileId] }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);
    return data.id;
  };

  const createAssistant = async (vectorStoreId) => {
    setStatus("Creating assistant...");
    const response = await fetch("https://api.openai.com/v1/assistants", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
        "OpenAI-Beta": "assistants=v2",
      },
      body: JSON.stringify({
        name: assistantName,
        // description: assistantDesc, 
        instructions:assistantInst, // הוראות קבועות, הרשאה למנהל-על לשנות את ההוראה הקבוע
        model: "gpt-4.1-mini",
        tools: [{ type: "file_search" }],
        tool_resources: {
          file_search: {
            vector_store_ids: [vectorStoreId],
          },
        },
        metadata: {
        updatedBy: "ReactApp",
      },
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);
    return data.id;
  };

  
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    MyFileHandler(file);
  };
  const handleCreateAssistant = async (e) => {
    setFileName(MyFile.name);
    setStatus("Starting...");

    try {
      const fileId = await uploadFile(MyFile);
      const vectorStoreId = await createVectorStore(fileId);
      const assistant = await createAssistant(vectorStoreId);

      setAssistantId(assistant);
      setStatus("✅ Assistant created successfully!");
    } catch (err) {
      console.error(err);
      setStatus(`❌ Error: ${err.message}`);
    }
  };

  return (
    <div className="add-assistant" style={{ padding: "1rem" }}>
      <Navbar />
       <div className="switchbox ">
            <div
              className={swithcer? "switchbox-cntiner":"switchbox-cntiner-active"}
              onClick={() => {
                switchHandler(false);
              }}
            >
             לערוך פרויקט 
            </div>
            <div
              className={swithcer? "switchbox-cntiner-active":"switchbox-cntiner"}
              onClick={() => {
                switchHandler(true);
              }}
            >
            ליצור פרויקט 
            </div>
          </div>
      <h2>לבנות ASSISTANT עם קובץ</h2>
      <div className="input-box">
          <label>שם הפרויקט</label>
          <input
            type="text"
            style={{ width: "200px" }}
            onChange={(e)=>assistantNameHandler(e.target.value)}
          />
      </div>
      {/* <div className="input-box">
          <label>מה ASSISTANT הזה עושה</label>
          <input
            type="text"
            style={{ width: "200px" }}
            onChange={(e)=>assistantInstHandler(e.target.value)}
          />
      </div> */}
      
      <div className="input-box">
          <label>הוסף קובץ</label>
          <input
            type="file"
            title="בחר קובץ"
            onChange={handleFileUpload}
            style={{ width: "300px",border:'1px solid black' }}
          ></input>
      </div>
      {fileName && <p>Selected file: {fileName}</p>}
      <p>{status}</p>
      <Button onClick={handleCreateAssistant} variant="outlined">לייצר ASSISTANT</Button>
      {assistantId && (
        <div>
          <p>Assistant ID:</p>
          <code>{assistantId}</code>
        </div>
      )}
    </div>
  );
}

export default AddAssistant;
