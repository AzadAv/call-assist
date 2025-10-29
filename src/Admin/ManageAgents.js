import React, { useEffect, useState } from "react";
import "./ManageAgents.css";
import Navbar from "../Navbar/Navbar";
import Backdrop from "../UI/Backdrop";
import Validation from "../UI/Validation";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import Cookies,{ useCookies } from 'react-cookie';

import { Button, MenuItem, TextField } from "@mui/material";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

import { db } from "../firebase";
import LoginError from "../Login/LoginError";
function ManageAgents() {
  const [cookies, setCookie, removeCookie] = useCookies(['user']);
  const [newAgent, newAgentHandler] = useState(false);
  const [switcher, switchHandler] = useState(false);
  const [message, messageHandler] = useState(false);

  const [Myfunction, myFunctionHandler] = useState();
  const [question, questionHandler] = useState();

  const [agentName, agentNameHandler] = useState("");
  const [agentMail, agentMailHandler] = useState("");
  const [removingAgent, removingAgentHandler] = useState();

  const [changingAgent, changingAgentHandler] = useState();
  const [changingAgentName, changingAgentNameHandler] = useState("");
  const [changingAgentEmail, changingAgentEmailHandler] = useState("");
  const [changingStatus,changingStatusHandler] = useState("");
  const [nameInput, nameInputHandler] = useState("");
  const [emailInput, emailInputHandler] = useState("");
  const [agents, agentsHandler] = useState([
    // {
    //   id: 0,
    //   name: "אזד אחונדוב",
    //   email: "akhundovazad@gmail.com",
    //   status: "agent",
    // },
    // {
    //   id: 1,
    //   name: "יונתן אביסטכרור",
    //   email: "jonathan@zen-energy.com",
    //   status: "agent",
    // },
    // {
    //   id: 2,
    //   name: "גרייס ערנקי",
    //   email: "akhundovazad@zen-energy.com",
    //   status: "agent",
    // },
    // {
    //   id: 3,
    //   name: "דנה עופר",
    //   email: "akhundovazad@zen-energy.com",
    //   status: "agent",
    // },
  ]);

  const agentsCollection = collection(db, "agents");

  const fetchAgents = async () => {
    const snapshot = await getDocs(agentsCollection);
    agentsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const AddAgent = async () => {
    if (validateEmail(agentMail)) {
      const NewAgent = {
        id: agents.length,
        name: agentName,
        email: agentMail,
        status: "agent",
        askedQuestions: 0,
      };
      questionHandler("בטוח רוצה להוסיף נציג חדש?");
      myFunctionHandler(true);
      messageHandler(true);
      // agentsHandler([...agents, NewAgent]);
      // await addDoc(agentsCollection,NewAgent);
      try {
        await addDoc(agentsCollection, NewAgent);
      } catch (error) {
        console.error("Error writing to Firestore:", error);
      }
      fetchAgents();
      // console.log()
    } else {
      console.log("email is not valid");
    }
  };
  function AddAgentToArray() {
    messageHandler("New Agent added successfully");
  }
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };
  // ///////////////////////////////
  const RemoveAgent = async () => {
    questionHandler("בטוח שאתה רוצה למחוק את הנציג?");
    myFunctionHandler(false);
    messageHandler(true);
  };
  const RemoveAgentFromArray = async () => {
    // const updatedAgents = agents.filter((agent) => agent.id !== removingAgent);
    // agentsHandler(updatedAgents);
    console.log(removingAgent);
    try {
    await deleteDoc(doc(db, "agents", removingAgent.id));
    } catch(error){

      console.log(error);
    }
    fetchAgents();
    console.log("Agent removed");
  };
  //////////////////////////////////
  const updateAgent = async () => {

try {
await updateDoc(doc(db, "agents", changingAgent.id), {
      name: changingAgentName,
      email: changingAgentEmail,
      status: changingStatus,
      // askedQuestions: agentToUpdateId.askedQuestions,
    });
} catch (error) {

  console.log(error);
}
    
    fetchAgents();
  };
  // console.log(agentsCollection);
  return (cookies.user !==''?
    <div className="manage-agents">
      <Navbar />
      <h2>נציגים</h2>
      <Button
        variant="contained"
        size="large"
        color="success"
        onClick={() => newAgentHandler(!newAgent)}
        sx={{ margin: "10px" }}
      >
        {newAgent?"סגור":"הוסף נציג"}
      </Button>
      <div className={newAgent ? "new-agent" : "none"}>
        <div
          style={{
            width: "60%",
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-around",
            alignItems: "center",
          }}
        >
          <TextField
            type="text"
            label="שם הנציג"
            onChange={(e) => agentNameHandler(e.target.value)}
          ></TextField>
          <TextField
            type="email"
            required
            label="כתובת מייל"
            onChange={(e) => agentMailHandler(e.target.value)}
          ></TextField>
        </div>
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            margin: "10px",
          }}
        >
          <Button
            disabled={agentName === "" || agentMail === ""}
            variant="contained"
            size="large"
            color="success"
            onClick={() => AddAgent()}
          >
            הוסף
          </Button>
        </div>
      </div>
      <h3>חיפוש</h3>
      <div className="agents-searchbox">
        <TextField
          type="text"
          label="שם הנציג"
          onChange={(e) => nameInputHandler(e.target.value)}
        ></TextField>
        <TextField
          type="text"
          label="כתובת מייל"
          onChange={(e) => emailInputHandler(e.target.value)}
        ></TextField>
      </div>

      <div className="agents-main">
        <div className="agents-main-line">
          <span className="head-sell"></span>
          <span className="head-sell">שם הנציג</span>
          <span className="head-sell">כתובת מייל</span>
          <span className="head-sell">שאלות</span>
          <span className="head-sell" style={{ borderLeft: "none" }}></span>
        </div>
        {agents.length===0 ?<div style={{ textAlign: "center", marginTop: "50px" }}>
                    <div className="loader"></div>
                  <p>Loading...</p>
                  </div> :agents
          .filter((agent)=>{return agent.status.match("agent")})
          .filter((agent) => {
            if (nameInput === "" && emailInput === "") {
              return agent;
            } else if (nameInput !== "" && emailInput === "") {
              return agent.name.match(nameInput);
            } else if (nameInput === "" && emailInput !== "") {
              return agent.email.match(emailInput);
            } else {
              return (
                agent.name.match(nameInput) && agent.email.match(emailInput)
              );
            }
          })
          .map((agent) => (
            <div className="agents-main-line">
              <span className="main-sell">
                <ChangeCircleIcon
                  onClick={() => {
                    switchHandler(true);
                    changingAgentHandler(agent);
                  }}
                  sx={{ color: "orange", cursor: "pointer" }}
                />
              </span>
              {/* <span className="main-sell">{agent.id}</span> */}
              <span className="main-sell">{agent.name}</span>
              <span className="main-sell">{agent.email}</span>
              <span className="main-sell">{agent.askedQuestions}</span>
              {/* <span className="main-sell">{agent.status}</span> */}
              <span
                className="main-sell"
                onClick={() => (removingAgentHandler(agent), RemoveAgent())}
              >
                <CancelIcon sx={{ color: "red", cursor: "pointer" }} />
              </span>
            </div>
          ))}
      </div>
      {/* {switcher ? (
        
      ):( "") } */}
      <Backdrop switcher={switcher} switchHandler={switchHandler}>
          <TextField
            disabled
            id="outlined-basic"
            type="text"
            className="textfield-input"
            label="שם הישן"
            variant="outlined"
            value={changingAgent && changingAgent.name}
          />
          <TextField
            id="outlined-basic"
            type="text"
            className="textfield-input"
            label="שם החדש"
            variant="outlined"
            onChange={(e) => changingAgentNameHandler(e.target.value)}
          />
          <TextField
            disabled
            id="outlined-basic"
            type="text"
            className="textfield-input"
            label="מייל הישן"
            variant="outlined"
            value={changingAgent && changingAgent.email}
          />
          <TextField
            id="outlined-basic"
            type="email"
            className="textfield-input"
            label="מייל החדש"
            variant="outlined"
            onChange={(e) => changingAgentEmailHandler(e.target.value)}
          />
          <TextField
            id="outlined-basic"
            select
            className="textfield-input"
            label="סטטוס"
            variant="outlined"
            onChange={(e) => changingStatusHandler(e.target.value)}
          >
            <MenuItem value="agent">נציג</MenuItem>
            <MenuItem value="manager">מנהל</MenuItem>
            <MenuItem value="top-manager">מנהל-על</MenuItem>
          </TextField>

          <Button
            disabled={
              !validateEmail(changingAgentEmail) ||
              changingAgentEmail === "" ||
              changingAgentName === "" ||
              changingStatus === ""
            }
            variant="contained"
            size="large"
            color="info"
            onClick={() => {
              updateAgent(changingAgent.id);
              switchHandler(true);
            }}
          >
            שמור
          </Button>
        </Backdrop>
      {message ? (
        <Validation question={question}>
          <Button
            size="large"
            color="success"
            variant="outlined"
            onClick={() => {
              {
                Myfunction ? AddAgentToArray() : RemoveAgentFromArray();
              }
              messageHandler(false);
            }}
          >
            כן
          </Button>
          <Button
            size="large"
            color="error"
            variant="outlined"
            onClick={() => messageHandler(false)}
          >
            לא
          </Button>
        </Validation>
      ) : (
        ""
      )}
    </div>:<LoginError/>
  );
}

export default ManageAgents;
