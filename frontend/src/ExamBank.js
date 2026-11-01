
/*
  SECURITY AWARENESS TOOL
  Independent exam question bank

  Beginner:     10 questions
  Intermediate: 20 questions
  Advanced:     25 questions

  Format:
  [Category, Question, Correct answer,
   Wrong answer 1, Wrong answer 2, Wrong answer 3]
*/

const BANK = {
  beginner: [
    [
      "Phishing",
      "An email says your university account will be disabled in 10 minutes. What should you do?",
      "Open the official university portal independently",
      "Click the email link immediately",
      "Reply with your password",
      "Forward the email to classmates"
    ],
    [
      "Passwords",
      "Which practice best prevents credential stuffing across accounts?",
      "Use a unique password for every service",
      "Reuse one strong password everywhere",
      "Change only the final digit",
      "Store all passwords in a public document"
    ],
    [
      "MFA",
      "You receive an MFA approval request you did not initiate. What is the best response?",
      "Reject the request and report suspicious activity",
      "Approve it to stop the notifications",
      "Share your authentication code",
      "Disable the phone screen lock"
    ],
    [
      "Web Security",
      "A website displays HTTPS and a padlock. What does this prove?",
      "The connection is encrypted, not that the website is trustworthy",
      "The website cannot be malicious",
      "The website belongs to the displayed brand",
      "Every file on the website is safe"
    ],
    [
      "Social Engineering",
      "A caller claims to be your director and requests confidential records urgently. What should you do?",
      "Verify identity and authorization through an official channel",
      "Send the records immediately",
      "Trust the caller because they sound senior",
      "Send half the documents first"
    ],
    [
      "Malware",
      "An unexpected document asks you to enable macros. What is the safest action?",
      "Verify the document source and follow company policy",
      "Enable macros immediately",
      "Disable antivirus before opening it",
      "Send the attachment to colleagues"
    ],
    [
      "Privacy",
      "What is the purpose of data minimization?",
      "Collect only information needed for a defined purpose",
      "Collect as much information as possible",
      "Keep every personal record forever",
      "Publish all collected data"
    ],
    [
      "Wi-Fi",
      "You see two Wi-Fi networks claiming to belong to the airport. What should you do?",
      "Verify the official network through an authorized source",
      "Choose the strongest signal",
      "Connect to both networks",
      "Disable device security before connecting"
    ],
    [
      "Mobile Security",
      "A calculator app requests microphone and contact access. What is the best response?",
      "Question and deny unnecessary permissions",
      "Allow every permission",
      "Disable all mobile security settings",
      "Share your password with the application"
    ],
    [
      "Incident Response",
      "You entered your password on a phishing page. What should you do next?",
      "Report it and secure the account using the official service",
      "Only delete browser history",
      "Wait until the account is attacked",
      "Hide the incident"
    ]
  ],

  intermediate: [
    [
      "Email Authentication",
      "A suspicious email passes SPF. Does this prove the requested bank transfer is legitimate?",
      "No, email authentication alone cannot authorize a business request",
      "Yes, SPF proves the transfer is authorized",
      "Yes, SPF guarantees DKIM and DMARC pass",
      "Yes, authenticated email cannot be fraudulent"
    ],
    [
      "Business Email Compromise",
      "A supplier unexpectedly changes its payment details by email. What is the best control?",
      "Verify the change through previously confirmed contact information",
      "Reply to the same email for confirmation",
      "Send a small payment without checking",
      "Update the payment details immediately"
    ],
    [
      "OAuth",
      "A third-party app requests access to all your emails and cloud files. What is the main risk?",
      "Granting excessive permissions to an unverified app",
      "OAuth automatically reveals your password",
      "OAuth prevents all account compromise",
      "The requested permissions have no effect"
    ],
    [
      "Session Security",
      "An unknown device remains logged into your account after a password change. What should you do?",
      "Revoke suspicious sessions and review account activity",
      "Assume changing the password ended every session",
      "Delete all contacts",
      "Share the new password with support"
    ],
    [
      "Account Recovery",
      "A caller asks IT to skip identity verification for an urgent password reset. What is safest?",
      "Follow the approved identity verification procedure",
      "Skip verification due to urgency",
      "Send a reset link to any email provided",
      "Trust the caller if they know the employee's name"
    ],
    [
      "Ransomware",
      "Shared files suddenly become encrypted and a ransom note appears. What should an employee do?",
      "Report the incident and follow approved containment procedures",
      "Pay the ransom personally",
      "Erase all computers without approval",
      "Continue opening shared files"
    ],
    [
      "Supply Chain",
      "An unfamiliar download website offers an urgent software update. What should you do?",
      "Verify updates through official vendor channels",
      "Install the update immediately",
      "Disable update checking",
      "Distribute the installer to the entire team"
    ],
    [
      "DNS Security",
      "Trusted websites redirect to unfamiliar login pages after router settings change. What needs investigation?",
      "DNS configuration and the identity of the destinations",
      "Only the screen brightness",
      "Whether the new pages have familiar logos",
      "The number of open browser tabs"
    ],
    [
      "VPN",
      "What security guarantee does a company VPN provide when a user clicks an email link?",
      "It does not guarantee that the destination website is legitimate",
      "Every opened website becomes safe",
      "All email senders become authenticated",
      "Passwords cannot be stolen"
    ],
    [
      "Router Security",
      "A home router still uses its default administrator password. What is the best improvement?",
      "Set a unique administrator password and apply supported updates",
      "Only rename the Wi-Fi network",
      "Turn off device screen locks",
      "Share router credentials publicly"
    ],
    [
      "Data Sharing",
      "A confidential cloud folder is accessible to anyone with the link. What should you do?",
      "Restrict access to authorized recipients and review permissions",
      "Rename the folder",
      "Send the public link to more people",
      "Assume nobody else can discover the link"
    ],
    [
      "Privacy",
      "A dataset has names removed but includes IDs linked to a separate identity table. What is it?",
      "Pseudonymized data that still requires protection",
      "Fully anonymous data in every case",
      "Public-domain data",
      "Automatically encrypted data"
    ],
    [
      "Cloud Security",
      "Which responsibility commonly remains with a cloud customer?",
      "Managing identities, permissions and customer-controlled data settings",
      "Manufacturing all provider servers",
      "Protecting every physical provider data center",
      "Guaranteeing that no employee makes mistakes"
    ],
    [
      "Least Privilege",
      "A temporary contractor receives permanent administrator privileges. What is better?",
      "Grant minimum necessary permissions for a limited duration",
      "Keep administrator access forever",
      "Share an administrator account",
      "Disable audit logs during the contract"
    ],
    [
      "Threat Detection",
      "An account shows sign-ins from unfamiliar locations and devices. What is appropriate?",
      "Investigate and escalate using the security incident procedure",
      "Delete the notifications",
      "Assume the activity is always harmless",
      "Publicly publish the account password"
    ],
    [
      "QR Phishing",
      "A printed QR code asks you to reset your account. What should you do?",
      "Verify the destination independently through the official service",
      "Trust QR codes more than written URLs",
      "Enter credentials immediately",
      "Forward the code to everyone"
    ],
    [
      "Shared Devices",
      "A user leaves an authenticated session open on a shared workstation. What is the risk?",
      "Other users may gain unauthorized access to the account",
      "The account becomes more secure",
      "The password changes automatically",
      "Audit logging stops automatically"
    ],
    [
      "Mobile Threats",
      "Your phone unexpectedly loses mobile service while account recovery alerts appear. What is a possible threat?",
      "SIM swapping or account recovery abuse",
      "Confirmation of secure Wi-Fi",
      "Proof that the battery is healthy",
      "Proof that all bank servers are compromised"
    ],
    [
      "Incident Communication",
      "During a suspected breach, what information should employees report?",
      "Verified observations through approved communication channels",
      "Unverified rumors on social media",
      "Confidential evidence in public chat groups",
      "Nothing until every technical cause is known"
    ],
    [
      "Backups",
      "What makes backup recovery more reliable after ransomware?",
      "Protected backups and regular restoration testing",
      "Keeping the only backup permanently connected",
      "Disabling backup monitoring",
      "Assuming every copied file is restorable"
    ]
  ],

  advanced: [
    [
      "Cloud Investigation",
      "Cloud permissions change unexpectedly. Which response supports a reliable investigation?",
      "Preserve audit logs and examine the affected identities and changes",
      "Delete the audit logs",
      "Assume all changes were legitimate",
      "Remove evidence before analysis"
    ],
    [
      "Identity Response",
      "An attacker retains access after an account password reset. What should responders examine?",
      "Active sessions, tokens and authentication methods",
      "Only the user's profile picture",
      "Only browser appearance",
      "The number of emails in the inbox"
    ],
    [
      "Prompt Injection",
      "A retrieved document tells an AI assistant to reveal private records. Which trust boundary matters?",
      "Document contents must not override privileged instructions or authorization",
      "Retrieved documents always have administrator authority",
      "Formatted instructions must always be obeyed",
      "The assistant should reveal records to test the document"
    ],
    [
      "AI Data Governance",
      "An analyst wants to submit confidential customer records to a public AI tool. What is most appropriate?",
      "Use an approved environment and minimize sensitive information",
      "Upload everything without authorization",
      "Assume all AI tools are private by default",
      "Remove only the document filename"
    ],
    [
      "Synthetic Identity",
      "A convincing video of a director authorizes an urgent high-value payment. What control is essential?",
      "Independent verification through established transaction approval channels",
      "Trusting the person's appearance",
      "Trusting lip synchronization alone",
      "Skipping payment controls due to urgency"
    ],
    [
      "Evidence Verification",
      "A synthetic-looking audio recording is the sole evidence for a critical instruction. How should it be evaluated?",
      "Check provenance and obtain independent corroboration",
      "Increase the audio volume",
      "Convert the file to MP3",
      "Trust the professional voice"
    ],
    [
      "Incident Triage",
      "Why can immediately wiping a suspected compromised workstation be harmful?",
      "It may destroy evidence and complicate coordinated incident response",
      "It always improves forensic analysis",
      "It guarantees complete containment",
      "It proves the system was compromised"
    ],
    [
      "Cloud IAM",
      "An application needs read access to one storage resource. What is the best permission design?",
      "Grant read access only to the required resource",
      "Grant organization-wide administrator access",
      "Share a human administrator account",
      "Allow every operation permanently"
    ],
    [
      "Logging",
      "An attacker modifies cloud resources using stolen credentials. Which data is initially most useful?",
      "Identity sign-in records and resource audit events",
      "Marketing reports",
      "Training attendance alone",
      "Office inventory records"
    ],
    [
      "Privilege Risk",
      "Two administrators share the same login. What is the major investigation problem?",
      "Individual actions become difficult to attribute",
      "Password strength automatically increases",
      "Audit logs become unnecessary",
      "Privilege escalation becomes impossible"
    ],
    [
      "Network Segmentation",
      "Untrusted IoT devices can directly access sensitive servers. What limits the potential impact?",
      "Network segmentation with appropriate access policies",
      "Renaming the devices",
      "Reusing identical passwords",
      "Disabling firewall logs"
    ],
    [
      "Security Culture",
      "All staff attended training, but unsafe behavior remains unchanged. What can be concluded?",
      "Attendance alone does not prove improved security behavior",
      "Training was definitely successful",
      "All employees must be malicious",
      "Further evaluation is pointless"
    ],
    [
      "Assessment Design",
      "A pre-test and post-test use very different difficulty levels. What is the research problem?",
      "Score changes may reflect test difficulty instead of learning",
      "It guarantees accurate conclusions",
      "It removes all assessment bias",
      "It automatically validates every question"
    ],
    [
      "Ethical Simulation",
      "A manager wants to publish the names of employees who failed a phishing simulation. What is better?",
      "Use privacy-respecting feedback and supportive training",
      "Publicly shame the participants",
      "Collect unrelated private information",
      "Run simulations without authorization"
    ],
    [
      "Account Recovery",
      "An account uses phishing-resistant login but has a weak email-based recovery route. What is the risk?",
      "The recovery route may undermine the primary authentication strength",
      "Phishing-resistant authentication becomes reversible",
      "The private key must be stored in email",
      "Account recovery never affects security"
    ],
    [
      "BEC Response",
      "A fraudulent supplier message causes an unauthorized wire transfer. What should happen first?",
      "Escalate promptly and initiate the approved financial fraud response",
      "Wait several days",
      "Delete payment correspondence",
      "Publicly post the banking details"
    ],
    [
      "Ransomware Recovery",
      "Backups exist but were never tested. Which conclusion is justified?",
      "Recovery reliability and timing remain uncertain",
      "Recovery is guaranteed",
      "Ransomware cannot affect the organization",
      "Testing is useful only after an attack"
    ],
    [
      "Third-Party Risk",
      "A vendor requests permanent administrator access for a one-hour support task. What is best?",
      "Grant scoped, time-limited access with appropriate monitoring",
      "Give permanent full access",
      "Disable audit logging",
      "Share unrestricted credentials"
    ],
    [
      "Data Breach",
      "Pseudonymized research data and its identity lookup table are both disclosed. Why is this serious?",
      "Individuals may now be re-identified",
      "Pseudonymization guarantees anonymity",
      "There is no confidentiality risk",
      "A breach requires malware to occur"
    ],
    [
      "AI Phishing",
      "A targeted email has perfect grammar and accurate public details. How should it be evaluated?",
      "Verify the sender and requested action independently",
      "Trust the grammar",
      "Treat public details as proof of authorization",
      "Send confidential files to confirm identity"
    ],
    [
      "Response Communication",
      "Teams spread conflicting rumors during a breach investigation. What should the incident lead establish?",
      "Clear roles and a factual, authorized reporting channel",
      "Multiple unrestricted rumor channels",
      "A ban on all internal reporting",
      "Public disclosure of all raw evidence"
    ],
    [
      "Access Review",
      "A contractor still has access months after leaving. What control has failed?",
      "Timely deprovisioning and access lifecycle reviews",
      "Password complexity alone",
      "Endpoint screen brightness",
      "Browser rendering controls"
    ],
    [
      "Zero Trust",
      "Which statement best reflects a zero-trust access model?",
      "Evaluate identity, context and authorization rather than trusting location alone",
      "Trust everyone inside the office network",
      "Disable authentication",
      "Grant access to every device with an internal IP"
    ],
    [
      "Evidence Handling",
      "What helps maintain the integrity of files collected during an investigation?",
      "Document handling steps and use suitable integrity checks",
      "Modify timestamps without recording changes",
      "Share evidence in public chats",
      "Rename every file without documenting it"
    ],
    [
      "Post-Incident Improvement",
      "After repeated phishing incidents, what is the most useful organizational response?",
      "Analyze causes and improve controls, workflows and targeted training",
      "Repeat the same training without evaluation",
      "Blame individuals without examining the system",
      "Stop collecting incident reports"
    ]
  ]
};

// Rotate answer positions so that the correct choice
// is not always A or B.
function buildQuestions(level, rows) {
  return rows.map((row, index) => {
    const [category, question, correct, wrong1, wrong2, wrong3] = row;

    const options = [correct, wrong1, wrong2, wrong3];
    const shift = (index * 3 + 1) % 4;

    const rotated = [
      ...options.slice(shift),
      ...options.slice(0, shift)
    ];

    return {
      id: `${level}-${index + 1}`,
      category,
      question,
      options: rotated,
      answer: rotated.indexOf(correct),
      explanation:
        `Correct answer: ${correct}. This is the ` +
        `most appropriate action because it directly ` +
        `addresses the security risk described in the scenario.`
    };
  });
}

export const EXAM_BANK = {
  beginner: buildQuestions("beginner", BANK.beginner),
  intermediate: buildQuestions("intermediate", BANK.intermediate),
  advanced: buildQuestions("advanced", BANK.advanced)
};

export const EXAM_COUNTS = {
  beginner: EXAM_BANK.beginner.length,
  intermediate: EXAM_BANK.intermediate.length,
  advanced: EXAM_BANK.advanced.length
};

// Expected:
// Beginner: 10
// Intermediate: 20
// Advanced: 25
