import React, { useState, useEffect } from "react";
import "./Admin.css";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import Cookies,{ useCookies } from 'react-cookie';

import Navbar from "../Navbar/Navbar";
import { TextField } from "@mui/material";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import LoginError from "../Login/LoginError";
function Admin() {
  
  
const [cookies, setCookie, removeCookie] = useCookies(['user']);
  const ReadyQuestions = [
    {
      id: 0,
      question: "איך להטעין את הרכב?",
      date: "01/05/2025",
      agent: "יונתן אביסחרור",
      project: "זאן אנרגיה בע''מ",
      foundAnswer: false,
      answerFine: true,
      askedTimes: 5486,
    },
    {
      id: 1,
      question: "איך לשנות זרם באפליקציה?",
      date: "02/07/2025",
      agent: "גרייס ערנקי",
      project: "אופטי וואן בע''מ",
      foundAnswer: true,
      answerFine: false,
      askedTimes: 2098,
    },
    {
      id: 2,
      question: "למה עמדה לא מצליחה להתחבר לרכב?",
      date: "03/07/2025",
      agent: "ספי פינגרמן",
      project: "כפיר רכבת הקלה",
      foundAnswer: false,
      answerFine: true,
      askedTimes: 9456,
    },
    {
      id: 3,
      question: "אני לא מצליח/ה לחבר את הכבל. האם יש בעיה ברכב?",
      date: "04/07/2025",
      agent: "אחונדוב אזד",
      project: "פיתוח ותכנות",
      foundAnswer: true,
      answerFine: false,
      askedTimes: 2134,
    },
  ];
  const [agents, agentsHandler] = useState([]);
  const [projects,projectsHandler] = useState([]);
  const [questions,questionsHandler] = useState([]);

  const agentsCollection = collection(db, "agents");
  const projectsCollection = collection(db, "projects");
  const questionsCollection = collection(db,"questions");
  
    const fetchQuestions = async () => {
      const snapshot = await getDocs(questionsCollection);
      questionsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
    }
  const fetchAgents = async () => {
    const snapshot = await getDocs(agentsCollection);
    agentsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };
  const fetchProjects = async () => {
      const snapshot = await getDocs(projectsCollection);
      projectsHandler(
        snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
      );
    };

  useEffect(() => {
    fetchAgents();
    fetchProjects();
    fetchQuestions();
  }, []);

  // console.log(cookies.user);
  return (cookies.user !==''?
    <div className="admin">
      <Navbar />
      <div className="dashboard">
        <div className="dashboard-box">
          <h3>פרויקטים</h3>
          {/* <TextField
            id="outlined-basic"
            // type="t"
            //   label="תאריך"
            variant="outlined"
            placeholder="חפש פרויקט"
            sx={{ margin: "10px" }}
          /> */}
          {/* <div>מידע לגבי מנהל פעילות וסינון לפי מנהל פעילות</div> */}
          <div className="dashboard-line-head">
            <span className="dashboard-cell">פרויקט</span>
            <span className="dashboard-cell">שאלות</span>
            <span className="dashboard-cell">פעיל?</span>
          </div>
          {projects.map((project) => (
            <div className="dashboard-line">
              <span className="dashboard-cell">{project.name}</span>
              <span className="dashboard-cell">{project.askedQuestions}</span>
              <span className="dashboard-cell">
                {project.active ? (
                  <CheckCircleIcon sx={{ color: "green" }} />
                ) : (
                  <CancelIcon sx={{ color: "red" }} />
                )}
              </span>
            </div>
          ))}
        </div>
        <div className="dashboard-box">
          <h3>שאלות</h3>
          {/* <TextField
            id="outlined-basic"
            // type="t"
            //   label="תאריך"
            variant="outlined"
            placeholder="חפש שאלה"
            sx={{ margin: "10px" }}
          /> */}
          <div className="dashboard-line-head">
            <span className="dashboard-cell" style={{ width: "300px" }}>
              שאלה
            </span>
            <span className="dashboard-cell" style={{ width: "100px" }}>
              פרויקט
            </span>
          </div>
          {questions.map((item) => (
            <div className="dashboard-line">
              <span className="dashboard-cell" style={{ width: "300px" }}>
                {item.question}
              </span>
              <span className="dashboard-cell" style={{ width: "100px" }}>
                {item.project}
              </span>
            </div>
          ))}
        </div>
        <div className="dashboard-box">
          <h3>נציגים</h3>
          {/* <TextField
            id="outlined-basic"
            variant="outlined"
            placeholder="חפש נציג"
            sx={{ margin: "10px" }}
          /> */}
          <div className="dashboard-line-head">
            <span className="dashboard-cell">נציג</span>
            <span className="dashboard-cell">שאלות</span>
          </div>
          {agents && agents.filter((agent)=>{return agent.status.match("agent")})
            .map((agent) => (
              <div className="dashboard-line">
                <span className="dashboard-cell">{agent.name}</span>
                <span className="dashboard-cell">{agent.askedQuestions}</span>
              </div>
            ))}
        </div>
      </div>
    </div>:<LoginError/>
  );
}

export default Admin;
