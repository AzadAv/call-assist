import logo from "./logo.svg";
import "./App.css";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Redirect,
} from "react-router-dom";
import React, { Fragment, Suspense, useContext, useState } from "react";
import Login from "./Login/Login";
import Main from "./Main/Main";
import Projects from "./Projects/Projects";
import Admin from "./Admin/Admin";
import ManageProjects from "./Admin/ManageProjects";
import Questions from "./Admin/Questions";
import SuperAdmin from "./Admin/SuperAdmin";
import ManageAgents from "./Admin/ManageAgents";
import Simulation from "./Simulation/Simulation";
function App() {
  const [project, projectHandler] = useState("");
  const [agent, agentHandler] = useState();

  // console.log("Project " + project);
  return (
    <div className="App">
      <Router>
        {/* <Layout> */}
        <Suspense fallback={<div>Loading...</div>}>
          <Routes>
            <Route path="/" element={<Login setAgent={agentHandler}/>} />
            <Route path="/main" element={<Main project={project} agentName={ agent}/>}  />
            <Route
              path="/projects"
              element={<Projects  chooseProject={projectHandler}/>}
              
            />
            <Route path="/admin" element={<Admin />} />
            <Route path="/manage-projects" element={<ManageProjects />} />
            <Route path="/questions" element={<Questions />} />
            <Route path="/settings" element={<SuperAdmin />} />
            <Route path="/manage-agents" element={<ManageAgents />} />
            <Route path="/simulation" element={<Simulation />}/>
          </Routes>
        </Suspense>
        {/* </Layout> */}
      </Router>
      {/* <div style={{width:'100%',border:'1px solid black'}}>
        <p>EazyDevOps@2025</p>
      </div> */}
    </div>
  );
}

export default App;
