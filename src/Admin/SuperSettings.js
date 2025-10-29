import React, { useState,useEffect } from "react";
import "./SuperSettings.css";
import { Button, TextField,MenuItem } from "@mui/material";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  setDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot
} from "firebase/firestore";
function SuperSettings() {

  
  const [assistantInput, assistantInputHandler] = useState("");
  const [behaviourType,behaviourTypeHandler] = useState("");
  const [behaviour, behaviourHandler] = useState("");

  const settingsCollection = collection(db,"settings");
  const [settings,settingsHandler] = useState();

  

  const fetchSettings = async () => {

    const snapshot = await getDocs(settingsCollection);
    settingsHandler(snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })));
     const ref = doc(db, "settings", "config"); // users/{userId}
      const snap = await getDoc(ref);
      assistantInputHandler(snap.data().API_KEY);
      behaviourHandler(snap.data().assistantInst);
  }

  useEffect(() => {
      fetchSettings();
       // cleanup on unmount
    }, []);

  async function saveAssistantInput() {
    const ref = doc(db, "settings", "config"); 

  await setDoc(ref, {
   API_KEY: assistantInput, // update age field
  });
  console.log("Success to add API key");
  }
   function changeBehaviourType(){

    
  }
  async function saveBehaviour() {
    // console.log(behaviour);
    const ref = doc(db, "settings", "config"); 

  await updateDoc(ref, {
   assistantInst: behaviour, // =
  });
  }

  // console.log(settingsCollection);
  // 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
  return (
    <div className="super-settings">
      <h3>הגדרות</h3>
      <TextField
        label="קישור ל ASSISTANT AI"
        sx={{ width: "80%" }}
        placeholder={assistantInput}
        onChange={(e) => assistantInputHandler(e.target.value)}
      ></TextField>
      <Button
        sx={{ margin: "8px" }}
        variant="outlined"
        size="large"
        onClick={saveAssistantInput}
      >
        שמור קישור
      </Button>
      <h3>הוראה קבועה לכל הפרויקטים</h3>
      {/* <TextField
                  select
                  label="סוג הוראה קבועה"
                  value={behaviourType}
                  onChange={(e) => behaviourTypeHandler(e.target.value)}
                  sx={{minWidth:'230px'}}
                > 
                <MenuItem value={'שירות לקוחות'}>שירות לקוחות</MenuItem>
                <MenuItem value={"מכירות"}>מכירות</MenuItem>
                </TextField> */}
      <textarea
        style={{
          width: "80%",
          minHeight: "300px",
          margin: "10px",
          fontSize: "19px",
          fontWeight: "500",
        }}
        placeholder={behaviour}
        onChange={(e)=>behaviourHandler(e.target.value)}
      ></textarea>
      <Button
        disabled={behaviour===''}
        variant="contained"
        size="large"
        sx={{ margin: "8px" }}
        onClick={saveBehaviour}
      >
        שמור הוראות
      </Button>
    </div>
  );
}

export default SuperSettings;
