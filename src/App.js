import { useState } from "react";
import "./CredLedger.css";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xf8e81D47203A594245E36C48e151709F0C19fBe8";

const ABI = [
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_hash",
				"type": "string"
			}
		],
		"name": "issueCredential",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "",
				"type": "string"
			}
		],
		"name": "credentials",
		"outputs": [
			{
				"internalType": "string",
				"name": "certificateHash",
				"type": "string"
			},
			{
				"internalType": "address",
				"name": "issuer",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_hash",
				"type": "string"
			}
		],
		"name": "getCredential",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_hash",
				"type": "string"
			}
		],
		"name": "verifyCredential",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];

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
  //new edit
  const [storedHashes, setStoredHashes] = useState([]);

  // SHA HASH CONNECTION
  const generateHash = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    return hashHex;
  };

  const handleIssueChange = (e) => {
    const { name, value, files } = e.target;
    setIssueForm((prev) => ({
      ...prev,
      [name]: files ? files[0]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setIssueForm((prev) => ({
      ...prev,
      file,
    }));
  };

  // HASHING (UPDATE)
  const handleIssueSubmit = async (e) => {
    e.preventDefault();

    if (!issueForm.file) {
      alert("Upload file first");
      return;
    }

    try {
      const hash = await generateHash(issueForm.file);
      //new edit
      setStoredHashes((prev) => [...prev, hash]);
    
      const txHash = await issueToBlockchain(hash);

      console.log("SHA-256:", hash);

      setIssuedCredential({
        message: "Credential stored in blockchain successfully.",
        uploadedFileName: issueForm.file.name,
        hash: hash,
        txHash: txHash,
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
/*

  const handleVerify = () => {
    setVerifyResult({
      status: "pending",
      message: "Verification module is ready for backend integration.",
    });
  };
*/ 
const handleVerify = () => {
  const exists = storedHashes.includes(verifyInput.trim());

  if (exists) {
    setVerifyResult({
      status: "valid",
      message: "Hash Found: Credential is VALID",
    });
  } else {
    setVerifyResult({
      status: "invalid",
      message: "Credential NOT FOUND",
    });
  }
};
  const issueToBlockchain = async (hash) => {
  try {
    if (!window.ethereum) {
      alert("Install MetaMask");
      return;
    }

    // connect wallet
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();

    // connect contract
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      ABI,
      signer
    );

    // call function
    const tx = await contract.issueCredential(hash);

    console.log("Transaction sent:", tx.hash);

    await tx.wait();

    console.log("Transaction confirmed");

    return tx.hash;

  } catch (err) {
    console.error("Blockchain error:", err);
    alert("Blockchain transaction failed");
  }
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
              Enter student and certificate details to create a credential record.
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
              <div className="form-group">
  <label htmlFor="issueDate">Certificate Issue date</label>

              <input
                type="date"
                name="issueDate"
                value={issueForm.issueDate}
                onChange={handleIssueChange}
                required
              />
              </div>




              <div className="file-upload-box">
                <label htmlFor="certificateFile" className="file-upload-label">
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
                <h3>Credential Processed ✅</h3>
                <p>{issuedCredential.message}</p>

                <p>
                  <strong>Uploaded File:</strong>{" "}
                  {issuedCredential.uploadedFileName}
                </p>

                <p>
                  <strong>SHA-256 Hash:</strong> {issuedCredential.hash}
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
                <h3>
  {verifyResult.status === "valid"
    ? "Valid Credential ✅"
    : "Invalid Credential ❌"}
</h3>
                <p>{verifyResult.message}</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}