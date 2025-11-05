import React, { useState, useEffect } from "react";
import "./Main.css";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import Logo from "../callassist.jpg";
import UserLogo from "../small-logo.png";
import { Button } from "@mui/material";
import Prompt from "./Prompt";
import Navbar from "./Navbar";
import { Link } from "react-router-dom";
import Login from "../Login/Login";
import LoginError from "../Login/LoginError";
import { useCookies, Cookies } from "react-cookie";
function Main(props) {
  const [cookies, setCookie, removeCookie] = useCookies(["user"]);
  const [questions, setQuestions] = useState([]);

  const questionsCollection = collection(db, "questions");

  const fetchQuestions = async () => {
    const snapshot = await getDocs(questionsCollection);
    setQuestions(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  // console.log(Cookies.use)
  return (cookies.user !==''?(
    <div className="main">
      {/* <Navbar askedQuestions={questions} project={props.project} agent={props.agentName}/> */}
      <div className="prompt">
        <div className="head">
          <div className="main-buttons-box">
          <div className="user">
            <img src={UserLogo} className="profile-pic"></img>
            <div>{cookies.user}</div>
          </div>
          {cookies.status !== "agent" ? (
            <div className="main-buttons-box">
              <Link to={"/admin"}>
              <Button variant="outlined" color="success" id="btn">
                לניהול פרויקטים
              </Button>
            </Link>
            <Link to={"/"}>
              <Button
                variant="outlined"
                color="error"
                id="btn"
                onClick={() => {
                  setCookie("user", "", { path: "/" });
                  setCookie("status", "", { path: "/" });
                }}
              >
                יציאה מהמערכת
              </Button>
            </Link>
            </div>
            ) : (<div className="main-buttons-box"><Link to={"/"}>
              <Button
                variant="outlined"
                color="error"
                id="btn"
                onClick={() => {
                  setCookie("user", "", { path: "/" });
                  setCookie("status", "", { path: "/" });
                  setCookie("assistantId", "", { path: "/" });
                }}
              >
                יציאה מהמערכת
              </Button>
            </Link></div>)}
          </div>
          <img src={Logo} className="logo"></img>
          <div className="main-buttons-box">
            
            <Link to={"/projects"}>
              <Button variant="outlined" color="secondary" id="btn">
                להחליף פרויקט
              </Button>
            </Link>
          </div>
        </div>
        <Prompt
          askedQuestions={questions}
          defineQuestions={setQuestions}
          project={props.project}
          agent={props.agentName}
        />
      </div>
    </div>):<LoginError/>
  );
}

export default Main;
