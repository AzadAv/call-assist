import React, { useState, useEffect } from "react";
import "./Managers.css";

import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

import { Button, TextField,MenuItem } from "@mui/material";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import Backdrop from "../UI/Backdrop";
import { db } from "../firebase";
function Managers() {
  const [switcher,switchHandler] = useState(false);
  const [managers, managersHandler] = useState([]);
  const [managerName, managerNameHandler] = useState();
  const [managerMail, managerMailHandler] = useState();
  const [status,statusHandler] = useState("");

  const [removingManager, removingManagerHandler] = useState();
  const [changingManager, changingManagerHandler] = useState();
  const [changingManagerName, changingManagerNameHandler] = useState();
  const [changingManagerEmail, changingManagerEmailHandler] = useState();

  const agentsCollection = collection(db, "agents");
  const fetchAgents = async () => {
    const snapshot = await getDocs(agentsCollection);
    const allAgents =  snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    // 
    managersHandler(allAgents.filter((item) => {return item.status.match('manager') || item.status.match('top-manager')}));
  };
  useEffect(() => {
    fetchAgents();
  }, []);

  const AddManager = async () => {
    if (validateEmail(managerMail)) {
      const NewManager = {
        id: managers.length,
        name: managerName,
        email: managerMail,
        status: status,
        askedQuestions: 0,
      };
      //   questionHandler("בטוח רוצה להוסיף נציג חדש?");
      //   myFunctionHandler(true);
      //   messageHandler(true);
      // agentsHandler([...agents, NewAgent]);
      // await addDoc(agentsCollection,NewAgent);
      try {
        await addDoc(agentsCollection, NewManager);
      } catch (error) {
        console.error("Error writing to Firestore:", error);
      }
      fetchAgents();
      // console.log()
    } else {
      console.log("email is not valid");
    }
  };
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };
  // ///////////////////////////////
  const RemoveManager = async (manager) => {
    // const updatedAgents = agents.filter((agent) => agent.id !== removingAgent);
    // agentsHandler(updatedAgents);
    // console.log(removingAgent);
    try {
      await deleteDoc(doc(db, "agents", manager.id));
    } catch (error) {
      console.log(error);
    }
    fetchAgents();
    console.log("Agent removed");
  };
  //////////////////////////////////
  const UpdateManager = async () => {
    try {
      await updateDoc(doc(db, "agents", changingManager.id), {
        name: changingManagerName,
        email: changingManagerEmail,
        // status: "agent",
        // askedQuestions: agentToUpdateId.askedQuestions,
      });
    } catch (error) {
      console.log(error);
    }

    fetchAgents();
  };
  return (
    <div className="managers">
      <h3>מנהלים</h3>
      <Button sx={{width:'100px'}} variant="outlined" onClick={()=>switchHandler(!switcher)}>{switcher?"סגור":"הוסף מנהל"}</Button>
       <div className={switcher?"add-manager":"none"}>
                      <TextField
                        type="text"
                        label="שם המנהל"
                        onChange={(e) => managerNameHandler(e.target.value)}
                      ></TextField>
                      <TextField
                        id="outlined-basic"
                        label="מנהל פעילות"
                        className="textfield-input"
                        select
                        onChange={(e)=>{statusHandler(e.target.value)}}>
                          <MenuItem value={"manager"}>מנהל</MenuItem>
                          <MenuItem value={"top-manager"}>מנהל-על</MenuItem>
                        </TextField>
                      <TextField
                        type="email"
                        required
                        label="כתובת מייל"
                        onChange={(e) => managerMailHandler(e.target.value)}
                      ></TextField>
                      <Button
                        disabled={managerName === "" || managerMail === ""}
                        variant="contained"
                        size="large"
                        color="success"
                        onClick={() => AddManager()}
                      >
                        הוסף
                      </Button>
        </div>
      <div className="agents-main">
        <div className="agents-main-line">
          {/* <span className="head-sell"></span> */}
          <span className="head-sell">שם המנהל</span>
          <span className="head-sell">כתובת מייל</span>
          <span className="head-sell">סטטוס</span>
          {/* <span className="head-sell">שאלות</span> */}
          <span className="head-sell" style={{ borderLeft: "none" }}></span>
        </div>
        {managers.length===0? <div style={{ textAlign: "center", marginTop: "50px" }}>
                    <div className="loader"></div>
                  <p>Loading...</p>
                  </div> :managers
          //   .filter((agent) => {
          //     if (nameInput === "" && emailInput === "") {
          //       return agent;
          //     } else if (nameInput !== "" && emailInput === "") {
          //       return agent.name.match(nameInput);
          //     } else if (nameInput === "" && emailInput !== "") {
          //       return agent.email.match(emailInput);
          //     } else {
          //       return (
          //         agent.name.match(nameInput) && agent.email.match(emailInput)
          //       );
          //     }
          //   })
          .map((agent) => (
            <div className="agents-main-line">
              {/* <span className="main-sell">
                <ChangeCircleIcon
                  onClick={() => {
                    // switchHandler(false);
                    changingManagerHandler(agent);
                  }}
                  sx={{ color: "orange", cursor: "pointer" }}
                />
              </span> */}
              {/* <span className="main-sell">{agent.id}</span> */}
              <span className="main-sell">{agent.name}</span>
              <span className="main-sell">{agent.email}</span>
              {/* <span className="main-sell">{agent.askedQuestions}</span> */}
              <span className="main-sell">{agent.status==="manager"?"מנהל":"מנהל-על"}</span>
              <span
                className="main-sell"
                onClick={() => (removingManagerHandler(agent), RemoveManager(agent))}
              >
                <CancelIcon sx={{ color: "red", cursor: "pointer" }} />
              </span>
            </div>
          ))}
      </div>
      <Backdrop >
           
                    
      </Backdrop>

    </div>
  );
}

export default Managers;
