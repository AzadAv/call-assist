import React, { useState, useEffect, useRef } from "react";
import OpenAI from "openai";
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
import "./Prompt.css";
import { Button } from "@mui/material";
import { useCookies } from "react-cookie";
// import ReactTypingEffect from 'react-typing-effect';
import { TypeAnimation } from "react-type-animation";

import ThumbUpOffAltIcon from "@mui/icons-material/ThumbUpOffAlt";
import ThumbDownOffAltIcon from "@mui/icons-material/ThumbDownOffAlt";
import { PulseLoader } from "react-spinners";
function TypingEffect({ text, speed = 30 }) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let i = 0;
    setDisplayed(""); // reset when new text arrives

    const interval = setInterval(() => {
      setDisplayed((prev) => prev + text.charAt(i));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <span>{displayed}</span>;
}

function Prompt(props) {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0"); // Month is 0-indexed
  const year = today.getFullYear();
  var currentDate = `${day}/${month}/${year}`;

  const [cookies, setCookie, removeCookie] = useCookies(["user"]);
  const [input, setInput] = useState("");
  const [agents, setAgents] = useState([]);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answerLoading, setAnswerLoading] = useState(false);
  const [projects, projectsHandler] = useState([]);
  const [foundAnswerSwitcher, foundAnswerHandler] = useState();
  const [foundAnswerUsed, foundAnswerUsedHandler] = useState();
   const [threadId, setThreadId] = useState(null);

  const [askedFirst, setAskedFirst] = useState(false);

  // const [ASSISTANT_ID,]
  //Mine Api key
  // const API_KEY ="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";
  const [settings, settingsHandler] = useState();
  const [API_KEY, apiKeyHandler] = useState("");
  //Callbiz Api key
  // const API_KEY ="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";
  const ASSISTANT_ID = cookies.assistantId;
  const questionsCollection = collection(db, "questions");
  const [questions, setQuestions] = useState([]);
  const agentsCollection = collection(db, "agents");
  const projectsCollection = collection(db, "projects");
  const settingsCollection = collection(db, "settings");
  
  const fetchQuestions = async () => {
    const snapshot = await getDocs(questionsCollection);
    setQuestions(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    setLoading(false);
  };
  const fetchAgents = async () => {
    const snapshot = await getDocs(agentsCollection);
    setAgents(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };
  const fetchProjects = async () => {
    const snapshot = await getDocs(projectsCollection);
    projectsHandler(
      snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
    );
  };
  const fetchSettings = async () => {
    const snapshot = await getDocs(settingsCollection);
    settingsHandler(
      snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
    );
    const ref = doc(db, "settings", "config"); // users/{userId}
    const snap = await getDoc(ref);
    apiKeyHandler(snap.data().API_KEY);
  };
  var changingAgent = agents.filter((agent) => {
    return agent.name === cookies.user;
  });

  useEffect(() => {
    fetchQuestions();
    fetchAgents();
    fetchProjects();
    fetchSettings();
  }, []);

  // useEffect(() => {
  //   indexRef.current = 0;
  //   setDisplayedText("");
  //   var tempResponse = responses.map((r) => {
  //     return r.assistant;
  //   });

  //   console.log(tempResponse);
  //   console.log(tempResponse.length);

  //   const interval = setInterval(() => {
  //     setDisplayedText((prev) => prev + tempResponse[indexRef.current]);
  //     indexRef.current += 1;
  //     if (indexRef.current >= tempResponse.length) {
  //       clearInterval(interval);
  //     }
  //   }, 30);

  //   return () => clearInterval(interval);
  // }, [responses, 30]);

  const handleSend = async () => {
    setLoading(true);
    setAnswerLoading(true);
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
          assistant: assistantMessage?.content[0]?.text?.value || "",
          questionAnswered: false,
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
  const addQuestionToDb = async () => {
    var tempQuestion = {
      // id: questions.length,
      question: input,
      date: currentDate,
      agent: cookies.user,
      project: cookies.project,
      foundAnswer: "לא נבחר",
      answerFine: "לא נבחר",
    };
    // console.log(tempQuestion);
    try {
      await addDoc(questionsCollection, tempQuestion);
      await updateDoc(doc(db, "agents", changingAgent[0].id), {
        askedQuestions: changingAgent[0].askedQuestions + 1,
        // status: "agent",
        // askedQuestions: agentToUpdateId.askedQuestions,
      });
      props.defineQuestions([...props.askedQuestions, tempQuestion]);
    } catch (error) {
      console.error("Error with adding question to firestore", error);
    }
    fetchQuestions();
    fetchProjects();
    fetchAgents();
  };
  function AddNewInput(value) {
    // var item = {id:questions.length,questions:input};
    // setQuestions([...questions,item]);

    setInput(value);
  }
  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleClick();
    }
  };

  const updateAskedNum = async () => {
    console.log(cookies.project);
    try {
      // console.log(changingProject[0].id);
      const q = query(
        collection(db, "projects"),
        where("name", "==", cookies.project)
      );

      const querySnapshot = await getDocs(q);

      const docData = querySnapshot.docs[0].data();
      const askedQuestionsNum = docData.askedQuestions;
      // console.log("Age:", age);

      // Step 2: loop through results and update
      querySnapshot.forEach(async (docSnap) => {
        const ref = docSnap.ref; // direct reference to the doc
        await updateDoc(ref, { askedQuestions: askedQuestionsNum + 1 });
        // console.log("Updated:", docSnap.id);
      });
    } catch (error) {
      console.log(error);
    }
    fetchProjects();
  };

  const handleClick = async () => {
    // handleSend();
    // setDisplayedText();
    try {
      handleSend();
    } catch (error) {
      console.log(error);
    } finally {
      addQuestionToDb();
      updateAskedNum();
    }
    // handleSend();
  };

  async function foundAnswer(question) {
    // Step 1: find docs where field == value
    const q = query(
      collection(db, "questions"),
      where("question", "==", question)
    );

    const querySnapshot = await getDocs(q);

    // Step 2: loop through results and update
    querySnapshot.forEach(async (docSnap) => {
      const ref = docSnap.ref; // direct reference to the doc
      await updateDoc(ref, { foundAnswer: "כן" });
      console.log("Updated:", docSnap.id);
    });
    foundAnswerHandler(true);
    foundAnswerUsedHandler(true);
  }
  async function notFoundAnswer(question) {
    // Step 1: find docs where field == value
    const q = query(
      collection(db, "questions"),
      where("question", "==", question)
    );

    const querySnapshot = await getDocs(q);

    // Step 2: loop through results and update
    querySnapshot.forEach(async (docSnap) => {
      const ref = docSnap.ref; // direct reference to the doc
      await updateDoc(ref, { foundAnswer: "לא" });
      console.log("Updated:", docSnap.id);
    });

    foundAnswerHandler(false);
    foundAnswerUsedHandler(true);
  }
  async function answerIsFine(question) {
    // Step 1: find docs where field == value
    const q = query(
      collection(db, "questions"),
      where("question", "==", question)
    );

    const querySnapshot = await getDocs(q);

    // Step 2: loop through results and update
    querySnapshot.forEach(async (docSnap) => {
      const ref = docSnap.ref; // direct reference to the doc
      await updateDoc(ref, { answerFine: "כן" });
      console.log("Updated:", docSnap.id);
    });
  }

  function hideQuestion(question) {
    setResponses((prev) =>
      prev.map((item) =>
        item.user === question ? { ...item, questionAnswered: true } : item
      )
    );
  }
  async function answerIsNotFine(question) {
    // Step 1: find docs where field == value
    const q = query(
      collection(db, "questions"),
      where("question", "==", question)
    );

    const querySnapshot = await getDocs(q);

    // Step 2: loop through results and update
    querySnapshot.forEach(async (docSnap) => {
      const ref = docSnap.ref; // direct reference to the doc
      await updateDoc(ref, { answerFine: "לא" });
      console.log("Updated:", docSnap.id);
    });
  }

  // console.log("Responses: "+responses);
  // console.log(questionsCollection[0].question);
  //  console.log(questions);
  return (
    <div className="prompt-itself">
      <div className="navbar">
        <div className="buttons-boxx">
          {/* <img src={Logo} className='imgg'/> */}
          <span> פרויקט </span>
          <span style={{ fontSize: "20px", fontWeight: "600" }}>
            {cookies.project}
          </span>
          <span>שאלות שכבר שאלת...</span>
        </div>
        {loading ? (
          <div style={{ textAlign: "center", marginTop: "50px" }}>
            <div className="loader"></div>
            {/* <p>Loading...</p> */}
          </div>
        ) : (
          <div className="questions-div">
            {questions
              .filter((item) => {
                return (
                  item.project.match(props.project) &&
                  item.agent.match(cookies.user)
                );
              })
              .map((item) => (
                <div
                  className="question-box"
                  onClick={() => {
                    setInput(item.question);
                  }}
                >
                  <div className="questionn">{item.question}</div>
                </div>
              ))}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          // border: "10px solid green",
          width: "100%",
          alignItems: "center",
        }}
      >
        <div className="responses-after"
        // className={askedFirst ? "responses-after" : "responses-before"}
>
          {responses.map((r, i) => (
              <div key={i} className="middle-div">
                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-end",
                  }}
                >
                  <div
                    style={{
                      fontSize: "16px",
                      boxShadow: "rgba(66, 66, 66, 0.16) 0px 1px 4px",
                      padding: "7px",
                      borderRadius: "12px",
                      backgroundColor: "#0B2029",
                      color: 'white',
                      fontWeight: "600",
                    }}
                  >
                    {r.user}
                  </div>
                </div>
                <div
                  style={{
                    width: "90%",
                    display: "flex",
                    justifyContent: "flex-start",
                    padding: "30px",
                    //  border: "1px solid black",
                  }}
                >
                  <div className="answer">
                    <TypeAnimation
                      sequence={r.assistant}
                      speed={70} // fast speed so it looks instant
                      cursor={false} // hide cursor
                      repeat={0}
                      style={{ fontSize: "20px", display: "inline-block" }}
                    />
                    {r.questionAnswered ? (
                      <div className="answer-questions">
                        תודה רבה על תגובתך!
                      </div>
                    ) : (
                      <div className="answer-questions">
                        <span>האם התקבלה תשובה נכונה?</span>
                        <div
                          className="buttons"
                          onClick={() => {
                            answerIsFine(r.user);
                            hideQuestion(r.user);
                          }}
                        >
                          <ThumbUpOffAltIcon sx={{ color: "#24B4F1" }} />
                        </div>
                        <div
                          className="buttons"
                          onClick={() => {
                            answerIsNotFine(r.user);
                            hideQuestion(r.user);
                          }}
                        >
                          <ThumbDownOffAltIcon sx={{ color: "#162931" }} />
                        </div>
                      </div>
                    )}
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
        {/* {askedFirst ? "" : <h2 id="question">איך אפשר לעזור לך ? </h2>} */}
        <div
          // className={
          //   askedFirst ? "questions-box-after" : "questions-box-before"
          // }
          className="questions-box-after" >
          <div className="main-boxx">
            <div
              style={{
                display: "flex",
                flexDirection: "row",

                // justifyContent: "space-around",
                // border:'1px solid black'
              }}
              onKeyDown={handleKeyDown}
            >
              <input
                type="text"
                placeholder="תשאל משהו..."
                value={input}
                // onChange={(e) => setInput(e.target.value)}
                onChange={(e) => AddNewInput(e.target.value)}
                disabled={loading}
              ></input>
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={() => {
                  handleClick();
                  setAskedFirst(true);
                }}
                // onKeyDown={handleKeyDown}
                disabled={answerLoading || !input}
              >
                חפש
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Prompt;
