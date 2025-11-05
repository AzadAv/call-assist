import React, { useState, useEffect } from "react";
import "./Projects.css";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";
import Cookies, { useCookies } from "react-cookie";
import LoginError from "../Login/LoginError";

import Logo from "../small-logo.png";
import Zen from "../IMG/ZenEnergy.png";
import Kfir from "../IMG/Kfir.png";
import Optione from "../IMG/optione.png";
import Programming from "../IMG/programming.jpg";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { storage, db } from "../firebase";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
function Projects(props) {
  const [projects, projectsHandler] = useState([
    // {
    //   id: 0,
    //   logo: "",
    //   name: "זאן אנרגיה",
    //   startDate: "27/06/2025",
    //   agentsNum: "5",
    //   askedQuestions: "3467",
    //   projectManager: "נדב כהן",
    //   active: true,
    // },
    // {
    //   id: 1,
    //   logo: "",
    //   name: "OptiOne",
    //   startDate: "22/11/2024",
    //   agentsNum: "3",
    //   askedQuestions: "790",
    //   projectManager: "אלינור",
    //   active: false,
    // },
    // {
    //   id: 2,
    //   logo: "",
    //   name: "פיתוח ותכנות",
    //   startDate: "02/06/2025",
    //   agentsNum: "1",
    //   askedQuestions: "100",
    //   projectManager: "אסף שבי",
    //   active: true,
    // },
  ]);
  const [cookies, setCookie, removeCookie] = useCookies(["user"]);
  const projectsCollection = collection(db, "projects");
  const fetchProjects = async () => {
    const snapshot = await getDocs(projectsCollection);
    projectsHandler(
      snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }))
    );
  };

  useEffect(() => {
    fetchProjects();
    // fetchAgents();
  }, []);

  function Logout(){

    setCookie('user', '', { path: '/' });
    setCookie('status','', { path: '/' });
  }

  console.log(cookies.user);
  return (cookies.user!==''?
    <div className="projects">
      <div className="projects-header">
        {cookies.status !== "agent" ? (
          <div>
            <Link to={"/admin"}>
              <Button variant="contained" color="warning">
                לניהול פרויקטים
              </Button>
            </Link>
           
          </div>
        ) : ("")}
        {/* <img src={Logo} className="img" /> */}
        
        <Link to={"/"}>
          <Button variant="outlined" color="error" onClick={Logout}>
            יציאה
          </Button>
        </Link>
        <h3>ברוך הבא, {cookies.user}!</h3>
         <Link to={"/simulation"}>
          <Button variant="contained" color="secondary" onClick={
            ()=>{setCookie("assistantId", "asst_BvojmdwXFpY8xi2zWbkdQSX2", { path: "/" });}
          }>
            סימולציות
          </Button>
        </Link>
      </div>
      <div className="projects-container">
        {projects.map((project) => (
          <div className="project-box">
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <h2>{project.name}</h2>
            </div>
            <img src={project.logo} className="project-box-logo"></img>
            <div className="line">
              <p>כמות השאלות ששאלת : </p>
              <span>{project.askedQuestions}</span>
            </div>
            <Link to={"/main"}>
              <Button
                variant="contained"
                size="large"
                color="success"
                onClick={() => {
                  props.chooseProject(project.name);
                  setCookie("assistantId", project.projectId, { path: "/" });
                  setCookie("project", project.name, { path: "/" });
                }}
              >
                בחר
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>:<LoginError/>
  );
}

export default Projects;
