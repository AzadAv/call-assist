import React, { useState,useEffect } from 'react'
import "./Simulation.css"
import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  getCountFromServer,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import LoginError from '../Login/LoginError'
import Logo from "../callassist.jpg"

import { Button } from '@mui/material'
import { Link } from "react-router-dom";
import { useCookies,Cookies } from 'react-cookie';

import { TypeAnimation } from "react-type-animation";
import { PulseLoader } from "react-spinners";
function Simulation() {

    const [cookies, setCookie, removeCookie] = useCookies(['user']);
    const [questions,setQuestions] = React.useState([]);
    const [input,setInput] = React.useState('');
    const [settings, settingsHandler] = useState();
    const [API_KEY, apiKeyHandler] = useState("");  
    const ASSISTANT_ID = cookies.assistantId;

    const [threadId, setThreadId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [responses, setResponses] = useState([]);
    const [answerLoading, setAnswerLoading] = useState(false);
    const settingsCollection = collection(db, "settings");
    // const [answerLoading,]
    const fetchSettings = async () => {
        const snapshot = await getDocs(settingsCollection);
        settingsHandler(
          snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
        );
        const ref = doc(db, "settings", "config"); // users/{userId}
        const snap = await getDoc(ref);
        apiKeyHandler(snap.data().API_KEY);
      };

      useEffect(() => {
          fetchSettings();
        }, []);

    function Logout(){

    setCookie('user', '', { path: '/' });
    setCookie('status','', { path: '/' });
  
    
}
 
    /* const handleSend = async () => {
    if (!input.trim()) return;

    // Add user's message to state
    const newMessages = [...questions, { role: "user", content: input }];
    setQuestions(newMessages);
    setInput("");

    // Send to API
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-5", // or "gpt-4o-mini" for speed
        messages: newMessages, // send whole conversation
      }),
    });

    const data = await res.json();
    const reply = data.choices[0].message;

    // Add assistant reply
    setQuestions((prev) => [...prev, reply]);
    };*/

    const handleSend = async () => {

    setLoading(true);
    setAnswerLoading(true);

    // Add user's message to state
    // console.log("Inside of function "+questions);
    // const newMessages = [...questions, { role: "user", content: input }];
    // setQuestions(newMessages);
    // setInput("");

    const headers = {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "OpenAI-Beta": "assistants=v2",
    };

    try {
      // 1. Create a thread
        let currentThreadId = threadId;

    // ✅ Create thread only once
    if (!currentThreadId) {
      const threadRes = await fetch("https://api.openai.com/v1/threads", {
        method: "POST",
        headers,
      });
      const thread = await threadRes.json();
      currentThreadId = thread.id;
      setThreadId(thread.id);
    }

      // 2. Add a message to the thread
      await fetch(`https://api.openai.com/v1/threads/${currentThreadId}/messages`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          role: "user",
          content: input,
        }),
      });

      // 3. Run the assistant
      const runRes = await fetch(
        `https://api.openai.com/v1/threads/${currentThreadId}/runs`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            assistant_id: ASSISTANT_ID,
          }),
        }
      );
      const run = await runRes.json();

      // 4. Poll for completion
      let completed = false;
      let runStatus;
      while (!completed) {
        await new Promise((r) => setTimeout(r, 2000));
        runStatus = await fetch(
          `https://api.openai.com/v1/threads/${currentThreadId}/runs/${run.id}`,
          { headers }
        ).then((res) => res.json());

        completed = runStatus.status === "completed";
      }

      // 5. Fetch messages
      const messagesRes = await fetch(
        `https://api.openai.com/v1/threads/${currentThreadId}/messages`,
        { headers }
      );
      const messagesData = await messagesRes.json();

      const assistantMessage = messagesData.data.find(
        (m) => m.role === "assistant"
      );

      setResponses((prev) => [
        ...prev,
        {
          user: input,
          assistant: assistantMessage?.content[0]?.text?.value || ""
        },
      ]);
      // var item = { id: props.askedQuestions, question: input };
      // props.defineQuestions([...props.askedQuestions, item]);
      setInput("");
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setLoading(false);
      setAnswerLoading(false);
      console.log("Checking function ");
    }
  };

  const handleClick = async () => {
    
    try {
      handleSend();
    } catch (error) {
      console.log(error);
    } finally {

    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleClick();
    }
  };

//   console.log(ASSISTANT_ID);
// console.log(responses);
  return (cookies.user !==''?(
    <div className='simulation'>
        <div className='simulation-head'>
            <Link to={"/"}>
          <Button variant="outlined" color="error" id="btn"
          onClick={Logout}
          >
            יציאה{" "}
          </Button>
        </Link>
            <img src={Logo} style={{ width: "100px", margin: "5px" }}></img>

             <Link to={"/projects"}>
                      <Button variant="outlined" color="primary" id="btn">
                        מסך הראשי
                      </Button>
                    </Link>
        </div>
        <div className='messages-flow'>
            <div className='messages-flow-question'>ברוך הבא לסימולציות עם CallAssist ! מה תרצה לעשות היום ?</div>
            {responses.map((r, i) => (
              <div key={i} className="middle-div">
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <div className='messages-flow-question'>
                    {r.user}
                  </div>
                </div>
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-start",
                    // padding: "30px",
                    //  border: "1px solid black",
                  }}
                >
                  <div
                   className="messages-flow-answer"
                   >
                    <TypeAnimation
                      sequence={r.assistant}
                      speed={70} // fast speed so it looks instant
                      cursor={false} // hide cursor
                      repeat={0}
                      style={{ fontSize: "20px", display: "inline-block" }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {answerLoading ? (
            <div className="spinner-box">
              <PulseLoader color="#22B2EE" size={7} />
            </div>
          ) : (
            
          "")
          }
        </div>
        <div className='ask-bar'>
            <div className='ask-bar-input-box' onKeyDown={handleKeyDown}>
            <input
                    type="text"
                    placeholder="הקלד..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    // onChange={(e) => AddNewInput(e.target.value)}
                    // disabled={loading}
                ></input>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    onClick={()=>handleClick()}
                    // onKeyDown={addInput}
                   disabled={answerLoading || !input}
                >
                    שלח
                </Button>
            </div>
        </div>
    </div>):<LoginError/>
    
  )
}

export default Simulation