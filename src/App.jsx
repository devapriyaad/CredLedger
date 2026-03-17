import { useState } from "react";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("home");

  const [issueForm, setIssueForm] = useState({
    studentName: "",
    studentId: "",
    degree: "",
    certificateTitle: "",
    institutionName: "",
    issueDate: "",
    file: null,
  });

  const [verifyInput, setVerifyInput] = useState("");
  const [issuedCredential, setIssuedCredential] = useState(null);
  const [verifyResult, setVerifyResult] = useState(null);

  const handleIssueChange = (e) => {
    const { name, value } = e.target;
    setIssueForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setIssueForm((prev) => ({
      ...prev,
      file,
    }));
  };

  const handleIssueSubmit = (e) => {
    e.preventDefault();

    // Backend / blockchain / hash integration goes here later
    setIssuedCredential({
      message: "Credential request captured successfully.",
      uploadedFileName: issueForm.file ? issueForm.file.name : "No file uploaded",
    });

    setIssueForm({
      studentName: "",
      studentId: "",
      degree: "",
      certificateTitle: "",
      institutionName: "",
      issueDate: "",
      file: null,
    });
  };

  const handleVerify = () => {
    // Backend verification logic goes here later
    setVerifyResult({
      status: "pending",
      message: "Verification module is ready for backend integration.",
    });
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => setPage("home")}>
          CredLedger
        </div>

        <div className="nav-links">
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("issue")}>Issue Credential</button>
          <button onClick={() => setPage("verify")}>Verify</button>
        </div>
      </nav>

      <main className="main">
        {page === "home" && (
          <section className="hero card">
          <span className="badge">
            B<span className="slashed-zero">0</span>
            <span className="slashed-zero">0</span>LEANS
          </span>

            <h1>CredLedger</h1>

            <p className="subtitle">
              A platform for secure, tamper-resistant academic credential verification.
            </p>

            <div className="hero-buttons">
              <button className="primary-btn" onClick={() => setPage("issue")}>
                Issue Credential
              </button>

              <button
                className="secondary-btn"
                onClick={() => setPage("verify")}
              >
                Verify Credential
              </button>
            </div>

            <div className="feature-grid">
              <div className="feature-box">
                <h3>Secure</h3>
                <p>
                  Academic credentials can be issued through a structured and
                  reliable digital workflow.
                </p>
              </div>

              <div className="feature-box">
                <h3>Tamper-Resistant</h3>
                <p>
                  The system is designed to support future integrity checks and
                  secure record validation.
                </p>
              </div>

              <div className="feature-box">
                <h3>Fast Verification</h3>
                <p>
                  Employers and institutions can quickly validate credentials
                  through a simple verification interface.
                </p>
              </div>
            </div>
          </section>
        )}

        {page === "issue" && (
          <section className="card form-card">
            <h2>Issue Credential</h2>

            <p className="section-text">
              Enter student and certificate details to create a credential
              record.
            </p>

            <form onSubmit={handleIssueSubmit} className="form">
              <input
                type="text"
                name="studentName"
                placeholder="Student Name"
                value={issueForm.studentName}
                onChange={handleIssueChange}
                required
              />

              <input
                type="text"
                name="studentId"
                placeholder="Student ID"
                value={issueForm.studentId}
                onChange={handleIssueChange}
                required
              />

              <input
                type="text"
                name="degree"
                placeholder="Degree / Course"
                value={issueForm.degree}
                onChange={handleIssueChange}
                required
              />

              <input
                type="text"
                name="certificateTitle"
                placeholder="Certificate Title"
                value={issueForm.certificateTitle}
                onChange={handleIssueChange}
                required
              />

              <input
                type="text"
                name="institutionName"
                placeholder="Institution Name"
                value={issueForm.institutionName}
                onChange={handleIssueChange}
                required
              />

              <input
                type="date"
                name="issueDate"
                value={issueForm.issueDate}
                onChange={handleIssueChange}
                required
              />

              <div className="file-upload-box">
                <label
                  htmlFor="certificateFile"
                  className="file-upload-label"
                >
                  Upload Certificate
                </label>

                <input
                  id="certificateFile"
                  type="file"
                  onChange={handleFileChange}
                  className="hidden-file-input"
                />

                <label htmlFor="certificateFile" className="custom-file-button">
                  {issueForm.file
                    ? issueForm.file.name
                    : "Click to upload certificate"}
                </label>
              </div>

              <button type="submit" className="primary-btn full-btn">
                Issue Credential
              </button>
            </form>

            {issuedCredential && (
              <div className="result-card info">
                <h3>Request Captured ✅</h3>
                <p>{issuedCredential.message}</p>
                <p>
                  <strong>Uploaded File:</strong>{" "}
                  {issuedCredential.uploadedFileName}
                </p>
                <p>
                  This section is ready for backend response. You can later show
                  credential ID, SHA-256 hash, blockchain record, and storage
                  result here.
                </p>

                <button
                  className="secondary-btn"
                  onClick={() => setPage("verify")}
                >
                  Go to Verify
                </button>
              </div>
            )}
          </section>
        )}

        {page === "verify" && (
          <section className="card form-card">
            <h2>Verify Credential</h2>

            <p className="section-text">
              Enter a credential ID to verify it. 
            </p>

            <div className="form">
              <input
                type="text"
                placeholder="Enter Credential ID"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
              />

              <button className="primary-btn full-btn" onClick={handleVerify}>
                Verify
              </button>
            </div>

            {verifyResult && (
              <div className="result-card info">
                <h3>Verification Module Ready</h3>
                <p>{verifyResult.message}</p>
                <p>
                  Later, this section can display verification status, student
                  details, institution details, issue date, hash comparison, and
                  blockchain validation response.
                </p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}