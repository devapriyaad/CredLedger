import { useState } from "react";
import "./CredLedger.css";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xf8e81D47203A594245E36C48e151709F0C19fBe8";

const ABI = [
  {
    inputs: [{ internalType: "string", name: "_hash", type: "string" }],
    name: "issueCredential",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "", type: "string" }],
    name: "credentials",
    outputs: [
      { internalType: "string", name: "certificateHash", type: "string" },
      { internalType: "address", name: "issuer", type: "address" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "_hash", type: "string" }],
    name: "getCredential",
    outputs: [
      { internalType: "address", name: "", type: "address" },
      { internalType: "uint256", name: "", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "string", name: "_hash", type: "string" }],
    name: "verifyCredential",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
];

export default function App() {
  // ----------------- Role Selection -----------------
  const [roleSelected, setRoleSelected] = useState(false);
  const [role, setRole] = useState(""); // "student", "institution", "employer"

  const [page, setPage] = useState("home"); // Default page after role selection

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setRoleSelected(true);

    if (selectedRole === "student" || selectedRole === "institution") {
      setPage("issue");
    } else if (selectedRole === "employer") {
      setPage("verify");
    }
  };
  // --------------------------------------------------

  // ----------------- Forms & Inputs -----------------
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

  const [storedHashes, setStoredHashes] = useState([]);
  const [storedCredentials, setStoredCredentials] = useState([]);
  // --------------------------------------------------

  // ----------------- SHA-256 Hashing -----------------
  const generateHash = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };
  // ----------------------------------------------------

  const handleIssueChange = (e) => {
    const { name, value } = e.target;
    setIssueForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setIssueForm((prev) => ({ ...prev, file }));
  };

  // ----------------- Blockchain Transaction -----------------
  const issueToBlockchain = async (hash) => {
    try {
      if (!window.ethereum) {
        alert("Install MetaMask");
        return null;
      }

      // Ethers v6
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
      const tx = await contract.issueCredential(hash);
      await tx.wait();
      return tx.hash;
    } catch (err) {
      console.error("Blockchain error:", err);
      alert("Blockchain transaction failed");
      return null;
    }
  };
  // -------------------------------------------------------------

  const handleIssueSubmit = async (e) => {
    e.preventDefault();

    if (!issueForm.file) {
      alert("Upload file first");
      return;
    }

    try {
      const hash = await generateHash(issueForm.file);
      const txHash = await issueToBlockchain(hash);

      setStoredHashes((prev) => [...prev, hash]);

      const newCredential = {
        studentName: issueForm.studentName,
        studentId: issueForm.studentId,
        degree: issueForm.degree,
        certificateTitle: issueForm.certificateTitle,
        institutionName: issueForm.institutionName,
        issueDate: issueForm.issueDate,
        uploadedFileName: issueForm.file.name,
        hash,
        txHash,
      };
      setStoredCredentials((prev) => [newCredential, ...prev]);

      setIssuedCredential({
        message: "Credential stored successfully.",
        uploadedFileName: issueForm.file.name,
        hash,
        txHash,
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
    } catch (err) {
      console.error("Hashing failed:", err);
      alert("Error generating hash");
    }
  };

  const handleVerify = () => {
    const trimmedInput = verifyInput.trim();
    if (!trimmedInput) {
      alert("Enter credential hash");
      return;
    }

    const exists = storedHashes.includes(trimmedInput);
    const matchedCredential = storedCredentials.find(
      (item) => item.hash === trimmedInput
    );

    if (exists || matchedCredential) {
      setVerifyResult({
        status: "valid",
        message: "Hash Found: Credential is VALID",
        data: matchedCredential || null,
      });
    } else {
      setVerifyResult({
        status: "invalid",
        message: "Credential NOT FOUND",
        data: null,
      });
    }
  };

  const shortenHash = (hash) =>
    hash ? `${hash.slice(0, 12)}...${hash.slice(-10)}` : "-";

  return (
    <div className="app">
      {/* ----------------- Role Selection Screen ----------------- */}
      {!roleSelected && (
        <section
          className="card form-card"
          style={{ textAlign: "center", margin: "50px auto", maxWidth: "400px" }}
        >
          <h2>Select Your Role</h2>
          <p className="section-text">Choose your role to proceed:</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <button
              className="primary-btn full-btn"
              onClick={() => handleRoleSelect("student")}
            >
              Student
            </button>
            <button
              className="primary-btn full-btn"
              onClick={() => handleRoleSelect("institution")}
            >
              Institution
            </button>
            <button
              className="secondary-btn full-btn"
              onClick={() => handleRoleSelect("employer")}
            >
              Employer
            </button>
          </div>
        </section>
      )}

      {/* ----------------- Main App after Role Selection ----------------- */}
      {roleSelected && (
        <>
          <nav className="navbar">
            <div className="logo" onClick={() => setPage("home")}>
              CredLedger
            </div>
            <div className="nav-links">
              <button onClick={() => setPage("home")}>Home</button>
              <button onClick={() => setPage("issue")}>Issue Credential</button>
              <button onClick={() => setPage("verify")}>Verify</button>
              <button onClick={() => setPage("dashboard")}>Dashboard</button>
            </div>
          </nav>

          <main className="main">
            {/* Home */}
            {page === "home" && (
              <section className="hero card">
                <span className="badge">
                  B<span className="slashed-zero">0</span>
                  <span className="slashed-zero">0</span>LEANS
                </span>
                <h1>CredLedger</h1>
                <p className="subtitle">
                  A platform for secure, tamper-resistant academic credential
                  verification.
                </p>
                <div className="hero-buttons">
                  <button className="primary-btn" onClick={() => setPage("issue")}>
                    Issue Credential
                  </button>
                  <button className="secondary-btn" onClick={() => setPage("verify")}>
                    Verify Credential
                  </button>
                </div>
                <div className="feature-grid">
                  <div className="feature-box">
                    <h3>Secure</h3>
                    <p>Structured and reliable credential issuance workflow.</p>
                  </div>
                  <div className="feature-box">
                    <h3>Tamper-Resistant</h3>
                    <p>Hashes ensure integrity and prevent record tampering.</p>
                  </div>
                  <div className="feature-box">
                    <h3>Fast Verification</h3>
                    <p>Instant validation for employers and institutions.</p>
                  </div>
                </div>
              </section>
            )}

            {/* Issue Credential */}
            {page === "issue" && (
              <section className="card form-card">
                <h2>Issue Credential</h2>
                <p className="section-text">Enter student and certificate details.</p>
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
                  <div className="form-group">
                    <label htmlFor="issueDate">Certificate Issue Date</label>
                    <input
                      type="date"
                      id="issueDate"
                      name="issueDate"
                      value={issueForm.issueDate}
                      onChange={handleIssueChange}
                      required
                    />
                  </div>
                  <div className="file-upload-box">
                    <input
                      id="certificateFile"
                      type="file"
                      onChange={handleFileChange}
                      className="hidden-file-input"
                    />
                    <label htmlFor="certificateFile" className="custom-file-button">
                      {issueForm.file ? issueForm.file.name : "Click to upload certificate"}
                    </label>
                  </div>
                  <button type="submit" className="primary-btn full-btn">
                    Issue Credential
                  </button>
                </form>

                {issuedCredential && (
                  <div className="result-card info">
                    <h3>Credential Processed ✅</h3>
                    <p>{issuedCredential.message}</p>
                    <p>
                      <strong>Uploaded File:</strong> {issuedCredential.uploadedFileName}
                    </p>
                    <p>
                      <strong>SHA-256 Hash:</strong> {issuedCredential.hash}
                    </p>
                    {issuedCredential.txHash && (
                      <p>
                        <strong>Transaction Hash:</strong> {issuedCredential.txHash}
                      </p>
                    )}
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

            {/* Verify Credential */}
            {page === "verify" && (
              <section className="card form-card">
                <h2>Verify Credential</h2>
                <p className="section-text">Enter credential hash to verify.</p>
                <div className="form">
                  <input
                    type="text"
                    placeholder="Enter Credential Hash"
                    value={verifyInput}
                    onChange={(e) => setVerifyInput(e.target.value)}
                  />
                  <button className="primary-btn full-btn" onClick={handleVerify}>
                    Verify
                  </button>
                </div>
                {verifyResult && (
                  <div
                    className={`result-card ${
                      verifyResult.status === "valid" ? "success" : "danger"
                    }`}
                  >
                    <h3>
                      {verifyResult.status === "valid"
                        ? "Valid Credential ✅"
                        : "Invalid Credential ❌"}
                    </h3>
                    <p>{verifyResult.message}</p>
                    {verifyResult.data && (
                      <div className="verify-details">
                        <p>
                          <strong>Student Name:</strong> {verifyResult.data.studentName}
                        </p>
                        <p>
                          <strong>Student ID:</strong> {verifyResult.data.studentId}
                        </p>
                        <p>
                          <strong>Degree:</strong> {verifyResult.data.degree}
                        </p>
                        <p>
                          <strong>Certificate Title:</strong>{" "}
                          {verifyResult.data.certificateTitle}
                        </p>
                        <p>
                          <strong>Institution:</strong> {verifyResult.data.institutionName}
                        </p>
                        <p>
                          <strong>Issue Date:</strong> {verifyResult.data.issueDate}
                        </p>
                        <p>
                          <strong>Uploaded File:</strong> {verifyResult.data.uploadedFileName}
                        </p>
                        <p>
                          <strong>Hash:</strong> {verifyResult.data.hash}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Dashboard */}
            {page === "dashboard" && (
              <section className="card form-card">
                <div className="dashboard-header">
                  <div>
                    <h2>Credential Dashboard</h2>
                    <p className="section-text">View all issued credentials in this app.</p>
                  </div>
                  <div className="dashboard-count">
                    Total Records: <strong>{storedCredentials.length}</strong>
                  </div>
                </div>

                {storedCredentials.length === 0 ? (
                  <div className="empty-state">
                    <h3>No credentials yet</h3>
                    <p>Issue a credential first to see it here.</p>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="credential-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>ID</th>
                          <th>Degree</th>
                          <th>Certificate</th>
                          <th>Institution</th>
                          <th>Date</th>
                          <th>File</th>
                          <th>Hash</th>
                        </tr>
                      </thead>
                      <tbody>
                        {storedCredentials.map((item, index) => (
                          <tr key={index}>
                            <td>{item.studentName}</td>
                            <td>{item.studentId}</td>
                            <td>{item.degree}</td>
                            <td>{item.certificateTitle}</td>
                            <td>{item.institutionName}</td>
                            <td>{item.issueDate}</td>
                            <td>{item.uploadedFileName}</td>
                            <td title={item.hash}>{shortenHash(item.hash)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </main>
        </>
      )}
    </div>
  );
}