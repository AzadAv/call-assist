import React, { useState, useEffect } from "react";
import "./ManageProjects.css";
import { Button, Select, TextField, MenuItem } from "@mui/material";
import { Link } from "react-router-dom";
import Logo from "../calltalk-logo.png";
import ChangeCircleIcon from "@mui/icons-material/ChangeCircle";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ReplayCircleFilledIcon from '@mui/icons-material/ReplayCircleFilled';
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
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
import Cookies, { useCookies } from "react-cookie";

import Navbar from "../Navbar/Navbar";
import Backdrop from "../UI/Backdrop";
import LoginError from "../Login/LoginError";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import Validation from "../UI/Validation";
function ManageProjects() {
  const [cookies, setCookie, removeCookie] = useCookies(["user"]);

  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0"); // Month is 0-indexed
  const year = today.getFullYear();
  var currentDate = `${day}/${month}/${year}`;

  const [swithcer, switchHandler] = useState(false);
  const [editSwitcher, editSwitcherHandler] = useState(false);
  const [addedToOpenAi, addedToOpenAiHandler] = useState(false);
  const [errorMessage, errorMessageHandler] = useState("");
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
  const [managers, managersHandler] = useState([]);

  const [status, setStatus] = useState("");

  const [assistantDate, assistantDateHandler] = useState(currentDate);
  const [logo, logoHandler] = useState(null);
  const [logoPreview, logoPreviewHandler] = useState(null);

  const [assistantId, setAssistantId] = useState("");
  const [assistantName, assistantNameHandler] = useState("");
  const [assistantInst, assistantInstHandler] = useState("");

  const [fileName, setFileName] = useState("");
  const [MyFile, MyFileHandler] = useState([]);
  const [fileNames, fileNamesHandler] = useState([]);
  const [chosenManager, chosenManagerHandler] = useState("");
  const [removingProject, removingProjectHandler] = useState();
  const [removingProjectId, removingProjectIdHandler] = useState("");

  const [settings, settingsHandler] = useState();

  const [fireId, fireIdHandler] = useState("");
  const [updatingId, updatingIdHandler] = useState("");
  const [updatingName, updatingNameHandler] = useState("");
  const [updatingManager, updatingManagerHandler] = useState("");
  const [updatingLogo, updatingLogoHandler] = useState();
  const [updatedFiles, updatedFilesHandler] = useState([]);
  const [updatingInst, updatingInstHandler] = useState("");
  const [updatingStatus, updatingStatusHandler] = useState(true);
  const [newFiles, newFilesHandler] = useState(false);
  const [deleteFiles,deleteFilesHandler] = useState(false);

  // const OPENAI_API_KEY ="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";
  const [OPENAI_API_KEY, openAiKeyHandler] = useState();
  // const OPENAI_API_KEY = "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";
  const projectsCollection = collection(db, "projects");
  const agentsCollection = collection(db, "agents");
  const settingsCollection = collection(db, "settings");
  const fetchAgents = async () => {
  const snapshot = await getDocs(agentsCollection);
    const allAgents = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));
    //
    managersHandler(
      allAgents.filter((item) => {
        return item.status.match("manager");
      })
    );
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
    assistantInstHandler(snap.data().assistantInst);
    openAiKeyHandler(snap.data().API_KEY);
  };

  useEffect(() => {
    fetchProjects();
    fetchAgents();
    fetchSettings();
  }, []);

  const uploadFile = async (files) => {
    setStatus("Uploading files...");
    const fileIds = [];
    for (let file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("purpose", "assistants");

      const res = await fetch("https://api.openai.com/v1/files", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`, // keep key in .env
        },
        body: formData,
      });

      const data = await res.json();
      console.log("Uploaded:", data);

      // uploadedFiles.push({ name: file.name });
      fileIds.push(data.id);
    }

    // fileNamesHandler(uploadedFiles);
    console.log(fileNames);
    return fileIds;
  };

  const createVectorStore = async (fileIds) => {
    setStatus("Creating vector store...");
    const response = await fetch("https://api.openai.com/v1/vector_stores", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
        "OpenAI-Beta": "assistants=v2",
      },
      body: JSON.stringify({ name: "My Multi-file Store" }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error.message);

    for (let fileId of fileIds) {
      const addRes = await fetch(
        `https://api.openai.com/v1/vector_stores/${data.id}/files`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({ file_id: fileId }), // ✅ must be a string
        }
      );
      const added = await addRes.json();
      console.log("Files added:", added);
    }

    setStatus("");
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
        instructions: assistantInst, // הוראות קבועות, הרשאה למנהל-על לשנות את ההוראה הקבוע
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
    console.log(data.id);
    setAssistantId(data.id);
    if (!response.ok) throw new Error(data.error.message);

    return data.id;
  };

  const handleFileChange = (e) => {
    console.log(e.target.files);
    const uploadedFiles = [];
    MyFileHandler([...e.target.files]);
    for (let file of e.target.files) {
      uploadedFiles.push({ name: file.name });
    }
    fileNamesHandler(uploadedFiles);
    // console.log(MyFile);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    const fileType = file.type;
    const isValid = fileType === "image/jpeg" || fileType === "image/png";
    if (!file) return;
    if (!isValid) {
      errorMessageHandler("Wrong file format");
      return;
    }
    logoPreviewHandler(URL.createObjectURL(file));

    const imageRef = ref(storage, `images/${Date.now()}_${file.name}`);

    try {
      // Step 1: Upload
      await uploadBytes(imageRef, file);

      // Step 2: Get URL
      const downloadURL = await getDownloadURL(imageRef);
      logoHandler(downloadURL);
    } catch (err) {
      console.log("Upload or URL fetch failed: " + err.message);
    }
  };
  const handleCreateProject = async (e) => {
    setFileName(MyFile.name);
    setStatus("Starting...");

    try {
      const fileId = await uploadFile(MyFile);
      const vectorStoreId = await createVectorStore(fileId);
      const assistant = await createAssistant(vectorStoreId);

      setAssistantId(assistant);

      setStatus("✅ Added to Open AI!");
      console.log(fileNames);
      const NewProject = {
        id: projects.length,
        date: assistantDate,
        name: assistantName,
        projectId: assistant,
        instructions: assistantInst,
        logo: logo,
        askedQuestions: 0,
        active: true,
        manager: chosenManager,
        files: fileNames,
      };
      try {
        await addDoc(projectsCollection, NewProject);
      } catch (error) {
        console.error("Error writing to Firestore:", error);
      }
      fetchProjects();
      setStatus("✅ Added to FireBase!");
      assistantDateHandler("");
      assistantNameHandler("");
      logoHandler(null);
      logoPreviewHandler(null);
      MyFileHandler(null);
      chosenManagerHandler("");
      addedToOpenAiHandler(!addedToOpenAi);
      switchHandler(!swithcer);
      setStatus("");
    } catch (err) {
      console.error(err);
      setStatus(`❌ Error: ${err.message}`);
    }
  };

  async function getAssistant(assistantId) {
    const response = await fetch(
      `https://api.openai.com/v1/assistants/${assistantId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "OpenAI-Beta": "assistants=v2",
        },
      }
    );
    return response.json();
  }
  async function listVectorStoreFiles(vectorStoreId) {
    const response = await fetch(
      `https://api.openai.com/v1/vector_stores/${vectorStoreId}/files`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "OpenAI-Beta": "assistants=v2",
        },
      }
    );

    const data = await response.json();
    // console.log("Files inside vector store:", data.data);
    return data.data; // array of {id, object, usage_bytes, ...}
  }
  async function getFileMeta(fileId) {
    const res = await fetch(`https://api.openai.com/v1/files/${fileId}`, {
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "OpenAI-Beta": "assistants=v2",
      },
    });

    // console.log(res.json());
    return res.json(); // contains {id, filename, bytes, created_at, purpose}
  }
  async function listAssistantFiles(assistantId) {
    const assistant = await getAssistant(assistantId);
    const vsIds = assistant.tool_resources?.file_search?.vector_store_ids || [];
    let allFiles = [];

    for (const vsId of vsIds) {
      const vsRes = await fetch(
        `https://api.openai.com/v1/vector_stores/${vsId}/files`,
        {
          headers: {
            Authorization: `Bearer ${OPENAI_API_KEY}`,
            "OpenAI-Beta": "assistants=v2",
          },
        }
      );
      const vsFiles = await vsRes.json();

      // iterate over the array safely
      for (const f of vsFiles.data || []) {
        const meta = await getFileMeta(f.id);
        allFiles.push({
          id: f.id,
          name: meta.filename, // ✅ actual file name
          size: meta.bytes,
        });
      }
    }

    // return allFiles;
    updatedFilesHandler(allFiles);
  }
  async function downloadFile(fileId, filename) {
    try {
      const res = await fetch(
        `https://api.openai.com/v1/files/${fileId}/content`,
        
        {
          method:"GET",
          headers: {
            Authorization: `Bearer ${OPENAI_API_KEY}`,
            "OpenAI-Beta": "assistants=v2",
          },
        }
      );

      if (!res.ok) {
      const errorText = await res.text(); // get error details
      throw new Error(`Download failed: ${res.status} ${errorText}`);
    }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename || `${fileId}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.log(error);
    }

    // if (!res.ok) throw new Error("Download failed");
  }
  const handleEditProject = async (
    assId,
    assName,
    assManager,
    assLogo,
    fireId
  ) => {
    editSwitcherHandler(true);
    listAssistantFiles(assId);
    updatingIdHandler(assId);
    updatingNameHandler(assName);
    updatingManagerHandler(assManager);
    logoHandler(assLogo);
    // console.log(updatedFiles);
    // MyFileHandler(updatedFiles);
    fireIdHandler(fireId);
  };
  async function updateAssistantFiles(vectorStoreId) {
    // console.log("VectorStoreId "+vectorStoreId);
    let withFiles = {
      name: updatingName,
      instructions: assistantInst, // הוראות קבועות, הרשאה למנהל-על לשנות את ההוראה הקבוע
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
    };
    let withoutFiles = {
      name: updatingName,
      instructions: assistantInst, // הוראות קבועות, הרשאה למנהל-על לשנות את ההוראה הקבוע
      model: "gpt-4.1-mini",
      tools: [{ type: "file_search" }],
      metadata: {
        updatedBy: "ReactApp",
      },
    };
    const res = await fetch(
      `https://api.openai.com/v1/assistants/${updatingId}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "Content-Type": "application/json",
          "OpenAI-Beta": "assistants=v2",
        },
        body: JSON.stringify(newFiles ? withFiles : withoutFiles),
      }
    );

    if (!res.ok) throw new Error("Assistant update failed");
    return res.json();
  }
  async function handleUpdateAssistantFiles() {
    // console.log("Name "+ updatingName);
    // console.log("updating Logo "+ updatingLogo);
    // console.log("Updating manager " + updatingManager);
    // console.log("Updating instructions +" + updatingInst);
    // console.log(fileNames);
    try {
      // console.log("My Files : " + MyFile);
      // console.log("Updated files : "+updatedFiles);

      const fileId = await uploadFile(MyFile);
      const vectorStoreId = await createVectorStore(fileId);
      const updatedAssistant = await updateAssistantFiles(vectorStoreId);

      setStatus("שומר נתונים...");

      let withFiles = {
        name: updatingName,
        logo: logo,
        active: updatingStatus,
        manager: updatingManager,
        instructions: assistantInst,
        files: fileNames,
      };

      let withoutFiles = {
        name: updatingName,
        logo: logo,
        active: updatingStatus,
        manager: updatingManager,
        instructions: assistantInst,
      };

      await updateDoc(
        doc(db, "projects", fireId),
        newFiles ? withFiles : withoutFiles
      );
    } catch (error) {
      console.log(error);
    }
    fetchProjects();
    editSwitcherHandler(false);
    newFilesHandler(false);
    setStatus("הנתונים נשמרו בהצלחה!");
    setStatus("");
  }
  const handleDeleteItem = async (project) => {
    // Create a new array by filtering out the item with the matching ID
    // const updatedItems = projects.filter((item) => item.id !== idToDelete);
    // Update the state with the new array
    // projectsHandler(updatedItems);
    const fileRef = ref(storage, project.logo);

    try {
      await deleteDoc(doc(db, "projects", project.id));
      await fetch(`https://api.openai.com/v1/assistants/${project.projectId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          "OpenAI-Beta": "assistants=v2",
        },
      });
      await deleteObject(fileRef);
    } catch (error) {
      console.log(error);
    }
    fetchProjects();
    console.log("deleted");
  };

  // console.log("date " + assistantDate);
  // console.log("name " + assistantName);
  // console.log("id " + assistantId);
  // console.log("manager " + chosenManager);
  // console.log("logo " + logo);
  // console.log("File Names");
  // console.log(updatedFiles);
  // console.log(updatedFiles);
  return cookies.user !== "" ? (
    <div className="manage-projects">
      <Navbar />
      <h2>פרויקטים</h2>
      <Button
        size="large"
        variant="contained"
        className="add-project-btn"
        onClick={() => {
          switchHandler(!swithcer);
        }}
        sx={{ margin: "10px" }}
      >
        הוסף פרויקט
      </Button>

      <div className="projects-box">
        {/* <div className="projects-box-head">
          <span>תאריך התחלה</span>
          <span>פרויקט</span>
          <span>מנהל פעילות</span>
          <span>כמה שאלות שאלו </span>
          <span>פעיל?</span>
          <span style={{ border: "none" }}></span>
        </div> */}
        {projects.length === 0 ? (
          <div style={{ textAlign: "center", marginTop: "50px" }}>
            <div className="loader"></div>
            <p>Loading...</p>
          </div>
        ) : (
          projects.map((project) => (
            <div className="projects-box-main">
              <h3>{project.name}</h3>
              <span> תאריך יצירה : {project.date}</span>
              <img
                src={project.logo}
                style={{
                  border: "1px solid black",
                  width: "100px",
                  height: "100px",
                  margin: "5px",
                }}
              ></img>
              <span>מנהל פעילות : {project.manager}</span>
              <span>כמות השאלות : {project.askedQuestions}</span>
              <span>קבצים :</span>
              <div
                style={{
                  // border: "1px solid black",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "spaceBetween",
                  alignItems: "center",
                  // backgroundColor:'rgba(236, 236, 236, 1)',
                  padding: "5px",
                  borderRadius: "10px",
                  width: "80%",
                  boxShadow: "rgba(0, 0, 0, 0.16) 0px 1px 4px",
                }}
              >
                {project.files.map((file) => (
                  <div style={{ margin: "3px" }}>{file.name}</div>
                ))}
              </div>
              <span
              // style={{ borderLeft: "1px solid black" }}
              >
                {" "}
                פרויקט פעיל ?
                {project.active ? (
                  <CheckCircleIcon sx={{ color: "green" }} />
                ) : (
                  <CancelIcon sx={{ color: "red" }} />
                )}
              </span>
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "space-around",
                  margin: "5px",
                }}
              >
                <Button
                  size="large"
                  variant="outlined"
                  color="error"
                  onClick={() => (
                    removingProjectHandler(project),
                    removingProjectIdHandler(project.projectId),
                    handleDeleteItem(project)
                  )}
                >
                  למחוק
                </Button>
                <Button
                  size="large"
                  color="warning"
                  variant="outlined"
                  onClick={() =>
                    handleEditProject(
                      project.projectId,
                      project.name,
                      project.manager,
                      project.logo,
                      project.id
                    )
                  }
                >
                  לשנות
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
      <Link to={"/admin"}>
        <Button
          variant="outlined"
          color="primary"
          id="btn"
          sx={{ margin: "10px" }}
        >
          דאשבורד
        </Button>
      </Link>

      {editSwitcher ? (
        <div className="project-edit-box">
          <div className="project-edit-box-second">
            <div className="close-btn-box">
              <HighlightOffIcon
                sx={{ cursor: "pointer" }}
                onClick={() => {
                  editSwitcherHandler(false);
                  MyFileHandler([]);
                  newFilesHandler(false);
                }}
              />
            </div>
            <div className="project-edit-box-center">
              <div className="cntiner">
                <TextField
                  label="שם"
                  value={updatingName}
                  onChange={(e) => updatingNameHandler(e.target.value)}
                  sx={{ minWidth: "230px" }}
                ></TextField>
                <TextField
                  select
                  label="האם פרויקט פעיל?"
                  value={updatingStatus}
                  onChange={(e) => updatingStatusHandler(e.target.value)}
                  // value={true}
                  sx={{ minWidth: "230px" }}
                >
                  <MenuItem value={true}>כן</MenuItem>
                  <MenuItem value={false}>לא</MenuItem>
                </TextField>
                {/* <TextField
                  select
                  label="סוג הוראה קבועה"
                  value={updatingInst}
                  onChange={(e) => updatingInstHandler(e.target.value)}
                  sx={{minWidth:'230px'}}
                > 
                <MenuItem value={'שירות לקוחות'}>שירות לקוחות</MenuItem>
                <MenuItem value={"מכירות"}>מכירות</MenuItem>
                </TextField> */}
                <TextField
                  select
                  label="מנהל"
                  value={updatingManager}
                  onChange={(e) => updatingManagerHandler(e.target.value)}
                  sx={{ minWidth: "230px" }}
                >
                  {managers.map((item) => (
                    <MenuItem value={item.name}>{item.name}</MenuItem>
                  ))}
                </TextField>
                <h4>הוראה</h4>
                <textarea
                  style={{
                    width: "80%",
                    minHeight: "200px",
                    margin: "10px",
                    fontSize: "19px",
                    fontWeight: "500",
                  }}
                  placeholder={assistantInst}
                  onChange={(e) => assistantInstHandler(e.target.value)}
                ></textarea>
              </div>
              <div className="cntiner">
                <div className={newFiles ? "none" : "existing-files"}>
                  <h3>קבצים קיימים</h3>
                  {updatedFiles.length === 0 ? (
                    <div style={{ textAlign: "center", marginTop: "50px" }}>
                      <div className="loader"></div>
                      <p>Loading...</p>
                    </div>
                  ) : (
                    updatedFiles.map((file) => (
                      <li
                        style={{
                          // maxWidth: "350px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          direction: "ltr",
                          margin:'5px'
                          // border: "1px solid black",
                        }}
                      >
                        {file.name} ({(file.size / 1024).toFixed(1)} KB)
                        {/* <Button
                          variant="outlined"
                          color="success"
                          onClick={() => downloadFile(file.id, file.name)}
                        >
                          להוריד
                        </Button> */}
                      </li>
                    ))
                  )}
                  <Button
                    variant="contained"
                    onClick={()=>deleteFilesHandler(true)}
                  >
                    למחוק קבצים
                  </Button>
                  {deleteFiles?
                  <Validation question={"האם אתה בטוח למחוק קבצים?"} >
                    <Button variant="outlined" color="success"   onClick={() => newFilesHandler(true)}>כן</Button>
                    <Button variant="outlined" color="error" onClick={()=>deleteFilesHandler(false)}>לא</Button>
                  </Validation>:""}
                </div>

                <div className={newFiles ? "new-files" : "none"}>
                  {MyFile &&
                    MyFile.map((file, idx) => (
                      <li
                        key={idx}
                        style={{
                          maxWidth: "300px",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          direction: "ltr",
                        }}
                      >
                        {file.name}
                        {/* <button onClick={() => handleFileUpload(file)}>Upload</button> */}
                      </li>
                    ))}
                  <input
                    type="file"
                    multiple
                    title="בחר קובץ"
                    className="textfield-input"
                    onChange={(e) => handleFileChange(e)}
                    accept=".pdf,.doc,.docx"
                    style={{ width: "250px" }}
                  ></input>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-around",
                    alignItems: "center",
                  }}
                >
                  <h3>לוגו</h3>
                  <input
                    type="file"
                    title="בחר לוגו"
                    accept="image/png, image/jpeg"
                    className="textfield-input"
                    onChange={handleLogoUpload}
                    style={{ width: "250px" }}
                  ></input>
                  <img
                    src={updatingLogo && updatingLogo}
                    style={{
                      border: "1px solid black",
                      width: "100px",
                      height: "100px",
                      margin: "5px",
                    }}
                  />
                </div>
              </div>
            </div>
            <div>{status}</div>
            <Button
              variant="contained"
              size="large"
              color="secondary"
              onClick={() => {
                handleUpdateAssistantFiles();
              }}
              // sx={{width:'100px'}}
            >
              שמור
            </Button>
          </div>
        </div>
      ) : (
        ""
      )}

      <Backdrop switcher={swithcer} switchHandler={switchHandler}>
        {/* <TextField
          id="outlined-basic"
          className="textfield-input"
          label="תאריך"
          type="date"
          variant="outlined"
          onChange={(e) => {
            assistantDateHandler(e.target.value);
          }}
          // defaultValue={"11/12/2025"}
        /> */}
        <Button variant="outlined" color="secondary" size="large" onClick={()=>{
          addedToOpenAiHandler(false);
          logoPreviewHandler("");
          chosenManagerHandler("");
          assistantNameHandler("");
          MyFileHandler([]);
        }}><ReplayCircleFilledIcon /></Button>
        <div className={addedToOpenAi ? "none" : "input-box"}>
          <label>בחר לוגו</label>
          <input
            type="file"
            title="בחר לוגו"
            accept="image/png, image/jpeg"
            className="textfield-input"
            onChange={handleLogoUpload}
            style={{ width: "250px" }}
          ></input>
          <img src={logoPreview} alt="Preview" style={{ width: "100px",borderRadius:'5px' }} />
          <TextField
          id="outlined-basic"
          label="מנהל פעילות"
          className="textfield-input"
          select
          placeholder=""
          variant="outlined"
          style={{ minWidth: "200px",margin:'10px'
           }}
          helperText={""}
          // error={true}
          onChange={(e) => {
            chosenManagerHandler(e.target.value);
          }}
          value={chosenManager}
        >
          {managers.map((item) => (
            <MenuItem value={item.name}>{item.name}</MenuItem>
          ))}
        </TextField>
        <p>{errorMessage}</p>
        <Button
          disabled={!assistantDate !== "" && !logo !== null && !chosenManager}
          variant="outlined"
          color="warning"
          onClick={() => addedToOpenAiHandler(true)}
        >
          שלב הבא
        </Button>
        </div>

        

        <div className={addedToOpenAi ? "new-project-second" : "none"}>
          <TextField
            id="outlined-basic"
            className="textfield-input"
            label="שם הפרויקט"
            variant="outlined"
            // value={assistantName}
            onChange={(e) => {
              assistantNameHandler(e.target.value);
            }}
          />
          <label>הוסף קבצים</label>
          <div className="input-box">
            {MyFile &&
              MyFile.map((file, idx) => (
                <span key={idx}>
                  {file.name}
                  {/* <button onClick={() => handleFileUpload(file)}>Upload</button> */}
                </span>
              ))}
            <input
              type="file"
              multiple
              title="בחר קובץ"
              className="textfield-input"
              onChange={(e) => handleFileChange(e)}
              accept=".pdf,.doc,.docx"
              style={{ width: "250px" }}
            ></input>
            {/* <Button disabled={MyFile && MyFile.length===0} onClick={(e) => handleFileUpload(e)}>Upload files</Button> */}
          </div>
          {/* {fileName && <p>Selected file: {fileName}</p>} */}
          <p>{status}</p>
          <Button
            disabled={!assistantName || MyFile === null}
            // MyFile!==null
            variant="contained"
            onClick={handleCreateProject}
            sx={{ width: "15px" }}
          >
            הוסף
          </Button>
        </div>
      </Backdrop>
    </div>
  ) : (
    <LoginError />
  );
}

export default ManageProjects;
