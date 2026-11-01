
/*
  SECURITY AWARENESS ACADEMY
  Professional Training Content

  3 Levels
  18 Modules
  54 Lessons

  Module IDs and lesson order remain unchanged.
*/

export const COURSES = [
  {
    id: "phishing",
    level: "beginner",
    category: "EMAIL SECURITY",
    title: "Phishing Fundamentals",
    subtitle: "Recognize suspicious messages and links",
    tint: "blue",
    duration: "36 min",

    outcomes: [
      "Distinguish a sender's claim from independently verified identity, identify manipulation cues and choose a safe verification path.",
      "Separate URL scheme, hostname and path; explain why HTTPS does not authenticate a claimed organization.",
      "Prioritize reporting, credential recovery and session review after suspected disclosure."
    ],

    lessons: [
      {
        title: "Anatomy of a phishing attempt",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Distinguish a sender's claim from independently verified identity, identify manipulation cues and choose a safe verification path.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Phishing is a form of social engineering in which an attacker uses deceptive communication to trick someone into revealing sensitive information, visiting a fraudulent website, downloading malicious content, or performing an unauthorized action. " +
              "Unlike attacks that rely only on technical vulnerabilities, phishing primarily exploits human trust and decision-making. Attackers often impersonate universities, banks or IT support teams. " +
              "A typical attack chain includes impersonation, a deceptive message, psychological pressure and a requested unsafe action. Not all attacks follow these steps or use urgency. " +
              "A professional-looking message, familiar logo or sender display name does not establish authenticity; verify identity and requested actions independently."
          },
          {
            heading: "Threat Analysis",
            body:
              "Example: an email from IT Helpdesk <help@university-support.example.test> threatens university account suspension within 15 minutes and directs the student to https://verify-account.example.test/login. " +
              "The displayed sender name is easy to imitate. The artificial deadline pressures the student to skip verification. " +
              "The sign-in destination has not been established as the university's real portal, and entering credentials there could disclose them. " +
              "Urgency alone does not prove fraud; the combination of an unexpected credential request, sender details and unverified destination creates the risk. " +
              "All domains in this example are fictional training data."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Step 1 — Pause: do not use the unexpected sign-in link, open attachments or disclose passwords or verification codes. " +
              "Step 2 — Verify independently: visit the university's known portal using a trusted bookmark and contact IT using independently published details. " +
              "Step 3 — Examine: compare the sender address, requested action and destination with verified information; logos, polished grammar and HTTPS are not sufficient proof. " +
              "Step 4 — Report: use the institution's approved phishing-reporting channel and follow its instructions. " +
              "If you already entered credentials, immediately report possible compromise and follow the official recovery process; account containment is covered in lesson three."
          }
        ],

        signals: [
          "Unexpected request involving passwords, MFA codes or payment details",
          "Pressure to bypass normal procedures",
          "Domain or destination that does not match an independently verified service"
        ],

        caseTitle: "The payroll message",

        case:
          "You receive 'Payroll update required by 16:00' with the display name 'HR Team'. The link opens a login page on payroll-review.example, although your company normally uses its own HR portal.",

        question:
          "What is the safest first action?",

        options: [
          "Open the HR portal using a trusted bookmark and ask HR through a known channel",
          "Sign in quickly to avoid missing the deadline",
          "Reply to the email requesting confirmation"
        ],

        answer: 0,

        explanation:
          "Independent verification breaks the attack chain. A convincing appearance and urgent deadline do not establish legitimacy."
      },

      {
        title: "URL analysis and impersonation",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Separate URL scheme, hostname and path; explain why HTTPS does not authenticate a claimed organization.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A URL includes a scheme, hostname, path and optional query. " +
              "In https://accounts.example.com.security-check.test/login, the hostname belongs to security-check.test, not example.com. " +
              "A familiar brand can appear as a subdomain or in a path without controlling the actual domain. " +
              "HTTPS helps protect the connection to the site you reached. It does not certify that the site is trustworthy or that it belongs to the organization it imitates. " +
              "Shortened links, QR codes and misleading anchor text can also hide destinations."
          },
          {
            heading: "Threat Analysis",
            body:
              "A deceptive address can put the trusted brand in a subdomain, path or query while the registrable domain belongs to someone else. " +
              "In https://login.university.example.edu, the host is under example.edu; https://university-login.example.test is a different domain. " +
              "The illustrative domains do not establish any real institution's ownership."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Read the hostname and identify the organization-controlled domain before entering credentials. " +
              "Do not treat a padlock as an ownership certificate: TLS encrypts communication with the destination, including fraudulent ones. " +
              "If uncertain, open a previously verified bookmark."
          }
        ],

        signals: [
          "Lookalike spelling or extra subdomains",
          "Unexpected redirects and shortened destinations",
          "Login requests reached from unsolicited messages"
        ],

        caseTitle: "The deceptive link",

        case:
          "A message says 'Visit your bank securely' and links to https://mybank.example.verify-session.test/auth. It has a padlock icon.",

        question:
          "Which statement is accurate?",

        options: [
          "The padlock proves it is the bank",
          "The destination is hosted under verify-session.test, so the bank identity is not established",
          "The word 'mybank' makes it safe"
        ],

        answer: 1,

        explanation:
          "The registrable domain is not the bank name. HTTPS alone cannot authenticate the business identity behind the site."
      },

      {
        title: "Respond, contain and report",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Prioritize reporting, credential recovery and session review after suspected disclosure.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Do not open unexpected attachments, approve requests or enter credentials. " +
              "Verify the alleged request by using a trusted application or known phone number. " +
              "Preserve useful indicators and use your organization's approved reporting channel. " +
              "If credentials were submitted, immediately notify the security team, change the password through the genuine service and review sessions and MFA settings. " +
              "If a file was executed or a device behaves suspiciously, follow the organization's incident-response instructions instead of attempting independent cleanup."
          },
          {
            heading: "Threat Analysis",
            body:
              "Once a password is entered on a counterfeit page, the information may already have been copied. " +
              "Deleting the email or closing the tab cannot retract the secret. " +
              "An attacker may attempt credential reuse, trigger MFA prompts or retain access through an established session."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Report promptly, navigate independently to the authentic service, change the exposed password and any reused passwords, and review sessions and MFA settings. " +
              "Follow institutional guidance for downloaded attachments and device investigation; do not erase evidence independently."
          }
        ],

        signals: [
          "Report promptly, without hiding a mistake",
          "Use a known legitimate sign-in route",
          "Provide timing and affected account information to responders"
        ],

        caseTitle: "After a mistaken sign-in",

        case:
          "You entered your university password into a page reached from a suspicious message. You now suspect the page was fraudulent.",

        question:
          "What is the best response?",

        options: [
          "Wait to see whether anything happens",
          "Delete your browser history and assume the issue is resolved",
          "Report immediately and change credentials through the official university portal"
        ],

        answer: 2,

        explanation:
          "Early reporting and credential rotation can reduce impact. Deleting history does not revoke credentials already disclosed."
      }
    ],

    references: [
      {
        label: "CISA Secure Our World",
        url: "https://www.cisa.gov/secure-our-world"
      }
    ]
  },

  // NEXT: Password & MFA Essentials

  // ==========================================
  // MODULE 02 — PASSWORD & MFA ESSENTIALS
  // ==========================================

  {
    id: "passwords",
    level: "beginner",
    category: "IDENTITY SECURITY",
    title: "Password & MFA Essentials",
    subtitle: "Protect accounts against credential theft and misuse",
    tint: "teal",
    duration: "36 min",

    outcomes: [
      "Explain how credential stuffing and password reuse increase account risk.",
      "Use password managers and secure account recovery practices.",
      "Recognize suspicious MFA prompts and understand phishing-resistant authentication."
    ],

    lessons: [
      {
        title: "Credential attacks and password design",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Explain credential stuffing, distinguish password reuse from password strength, and select appropriate password protections.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Passwords are authentication secrets used to demonstrate control of an account. Their security depends on uniqueness, resistance to guessing and protection against disclosure. " +
              "Credential stuffing occurs when attackers test username-and-password combinations obtained from one breach against other services. Password spraying instead tests a small number of common passwords across many accounts. " +
              "A password may be difficult to guess yet still unsafe if it is reused or stolen through phishing. Unique passwords limit the impact of a breach affecting another service. " +
              "Long, randomly generated passwords or passphrases help resist guessing; password managers make uniqueness practical across many accounts."
          },
          {
            heading: "Threat Analysis",
            body:
              "A student uses the same password for university email and an online store. The store suffers a data breach, exposing login credentials. " +
              "An attacker tests the stolen combination against the university service and may gain access even though the university itself was not breached. " +
              "Simply adding a symbol to the reused password does not address the original exposure. The relevant risk is that a secret used on multiple websites can compromise multiple accounts."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Use a distinct password for every account, preferably generated and stored by a trusted password manager. " +
              "Choose long passwords and avoid predictable patterns, personal information or minor variations of an existing password. " +
              "Enable MFA where supported, particularly for email, financial and administrative accounts. " +
              "When a password is known or suspected to be compromised, replace it promptly and review other services where it was reused. " +
              "Do not assume frequent scheduled password changes provide better protection when no compromise is suspected."
          }
        ],

        signals: [
          "The same password is used across unrelated services",
          "A credential appears in a known breach notification",
          "Unexpected sign-in attempts or account-security alerts",
          "Simple password variations are used instead of unique secrets"
        ],

        caseTitle: "Case Study: A Breached Shopping Account",

        case:
          "A student learns that an online store suffered a credential breach. The student uses the same password for that store and the university email account. University MFA is enabled.",

        question:
          "Which action best reduces the immediate account risk?",

        options: [
          "Keep the password because MFA makes password reuse harmless",
          "Change only the shopping account's username",
          "Replace the reused passwords with different unique passwords and review account activity"
        ],

        answer: 2,

        explanation:
          "Credential stuffing exploits password reuse. MFA reduces risk but does not make an exposed password harmless. Replacing reused secrets and reviewing account activity addresses the exposure."
      },

      {
        title: "Password managers and recovery",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Explain how password managers support unique credentials and evaluate secure master-account and recovery practices.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A password manager stores credentials in a protected vault and helps users generate strong, unique passwords for different services. " +
              "This reduces the temptation to reuse passwords or save them in unprotected notes and spreadsheets. " +
              "The vault itself becomes an important security asset: access should be protected by strong authentication, and recovery methods must be considered before an emergency. " +
              "Some managers can also store passkeys, while organizational products may provide controlled sharing and administration. " +
              "Security depends on the product's design, configuration, device security and the user's protection of the account."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee stores 40 account passwords in an ordinary spreadsheet on a shared workstation. Anyone with access to the file may be able to read or copy the secrets. " +
              "If the same credentials are also reused, one exposure can affect several systems. " +
              "Moving the passwords into a manager reduces plaintext storage risks, but using a weak vault password or sharing the main account would create new exposure."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Select an organization-approved or reputable password manager and use its built-in generator for unique credentials. " +
              "Protect the manager with a strong master password or supported passkey and additional authentication where available. " +
              "Keep devices updated, enable automatic locking and avoid sharing the vault's main authentication secret. " +
              "Review the provider's recovery options in advance; some recovery methods are intentionally limited, and losing recovery information can result in permanent loss of access. " +
              "For organizational accounts, use approved sharing features rather than copying passwords into messages."
          }
        ],

        signals: [
          "Credentials stored in plaintext notes or spreadsheets",
          "Multiple accounts sharing the same password",
          "A password vault without appropriate access protection",
          "No understood recovery procedure for the vault"
        ],

        caseTitle: "Case Study: A Forgotten Vault Password",

        case:
          "A university employee has moved work credentials into an approved password manager but has not configured or documented the recovery procedure. They are worried about losing access.",

        question:
          "What is the best preventive step?",

        options: [
          "Review and configure the manager's supported recovery options using the organization's approved procedure",
          "Save the master password in a public shared document",
          "Give several coworkers the vault's main login password"
        ],

        answer: 0,

        explanation:
          "Recovery planning should use the manager's documented, authorized mechanisms. Sharing the master secret or storing it in an exposed location defeats the vault's protections."
      },

      {
        title: "MFA, passkeys and approval fatigue",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Distinguish MFA methods, recognize approval-fatigue attacks and explain why properly implemented passkeys resist phishing.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Multi-factor authentication (MFA) combines authentication factors, such as something you know and something you possess, to reduce reliance on passwords alone. " +
              "Methods include authenticator applications, security keys and other approved authenticators. Their resistance to phishing varies. " +
              "A push-notification method that asks users to approve a login can be abused when attackers repeatedly send requests, hoping the user will accept one. This is called MFA fatigue or push bombing. " +
              "Passkeys based on FIDO2/WebAuthn use public-key cryptography and are bound to the legitimate service's identity, helping prevent credentials from being entered into a lookalike website. " +
              "MFA is an important control but does not eliminate every account-compromise risk."
          },
          {
            heading: "Threat Analysis",
            body:
              "A student receives repeated authentication approval notifications without attempting to sign in. " +
              "An attacker may already know the student's password and be trying to persuade them to approve an unauthorized login. " +
              "A message or phone call claiming to be from IT support may accompany the prompts. " +
              "Approving an unfamiliar request can grant access. Ignoring the notifications without reporting them may leave an underlying password compromise unresolved."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Never approve an authentication request that you did not initiate. Reject the request and report repeated or suspicious prompts through an official channel. " +
              "Independently review account activity and change a potentially exposed password. " +
              "Where supported, prefer phishing-resistant authentication such as FIDO2 security keys or properly implemented passkeys. " +
              "Use account-recovery methods that are protected to an appropriate level, and never disclose one-time codes to someone who unexpectedly contacts you."
          }
        ],

        signals: [
          "Repeated MFA requests without a user-initiated sign-in",
          "Unexpected calls asking you to approve authentication",
          "Requests for one-time verification codes",
          "Unfamiliar devices or login locations in account activity"
        ],

        caseTitle: "Case Study: Unexpected MFA Requests",

        case:
          "An employee receives six login-approval notifications late at night. Shortly afterward, someone claiming to be IT support calls and asks the employee to approve one request to stop the alerts.",

        question:
          "What is the safest response?",

        options: [
          "Approve one notification to stop the repeated prompts",
          "Reject the requests, report the activity and verify account security through official channels",
          "Tell the caller the current one-time code instead"
        ],

        answer: 1,

        explanation:
          "An unsolicited MFA prompt must not be approved. Repeated requests may indicate an attacker attempting account access or manipulating the user into granting it."
      }
    ]
  },

  // ==========================================
  // MODULE 03 — SOCIAL ENGINEERING BASICS
  // ==========================================

  {
    id: "social",
    level: "beginner",
    category: "HUMAN SECURITY",
    title: "Social Engineering Basics",
    subtitle: "Recognize psychological manipulation and impersonation",
    tint: "violet",
    duration: "36 min",

    outcomes: [
      "Identify authority, urgency and emotional manipulation in security-related requests.",
      "Explain why prompt, supportive incident reporting reduces organizational risk.",
      "Recognize pretexting and verify unexpected IT-support requests."
    ],

    lessons: [
      {
        title: "Psychology of manipulation",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Recognize social-engineering techniques and separate a persuasive request from verified authorization.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Social engineering is the manipulation of people into disclosing information, granting access or performing actions that benefit an attacker. " +
              "It often exploits familiar psychological responses such as fear, urgency, curiosity, helpfulness or respect for authority. " +
              "An attacker may claim to be a senior manager, customer, technical specialist or public official. " +
              "The credibility of a story is not equivalent to verified identity or authorization. " +
              "Strong security decisions therefore depend on established approval procedures, not only on confidence, politeness or the status claimed by the requester."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee receives a message supposedly from the chief financial officer requesting a confidential report immediately. " +
              "The sender says the request is urgent and should remain secret. " +
              "Authority is used to discourage questions, urgency reduces time for verification, and secrecy prevents the employee from consulting normal approval channels. " +
              "The attacker may use accurate workplace details collected from public sources to strengthen the impersonation. " +
              "None of those details establishes that the requester is authorized to receive the report."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Identify unusual requests involving confidential data, credentials, payments or changes to normal procedures. " +
              "Verify identity through a contact method you already trust, and confirm that the person has the required authorization. " +
              "Follow established approval workflows even when a requester claims seniority or urgency. " +
              "If the request appears manipulative or attempts to bypass controls, stop the process and report the situation through an approved channel."
          }
        ],

        signals: [
          "A request to bypass normal approval procedures",
          "Pressure based on senior authority or an emergency",
          "Demands for secrecy or discouragement of verification",
          "Unexpected requests involving sensitive information"
        ],

        caseTitle: "Case Study: The Executive Request",

        case:
          "A new employee receives an urgent chat message from an account displaying the director's name. It requests an internal customer database and instructs the employee not to involve other team members.",

        question:
          "What should the employee do first?",

        options: [
          "Send the database because the display name matches the director",
          "Ask the sender for more personal information inside the same chat",
          "Verify identity and authorization through an established company channel before sharing any data"
        ],

        answer: 2,

        explanation:
          "Authority, secrecy and urgency can be manipulation tactics. The request should be verified independently and assessed against normal information-access rules."
      },

      {
        title: "Reporting culture and resilient response",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Explain the value of early incident reporting and identify reporting practices that support security learning rather than blame.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Security incidents are not prevented by technology alone. Organizations also depend on users reporting suspicious activity quickly and accurately. " +
              "An employee who clicks a malicious link, receives an unexpected MFA request or accidentally exposes information may notice the earliest sign of an attack. " +
              "A supportive reporting culture makes it easier to disclose mistakes without fear of humiliation. " +
              "Reports provide investigators with timely facts, help contain threats and reveal recurring weaknesses in training or security processes. " +
              "Reporting is an important security behavior even when the user is uncertain whether an incident occurred."
          },
          {
            heading: "Threat Analysis",
            body:
              "A staff member opens a suspicious attachment but hesitates to notify IT because they are embarrassed. " +
              "The delay may prevent the security team from examining the device, assessing exposure or blocking a broader campaign in time. " +
              "Concealing an event can create greater organizational risk than the original mistake. " +
              "A punitive or confusing reporting process may increase the likelihood of such delays."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Report suspected events promptly using the organization's approved channel. " +
              "Describe what happened, when it occurred, which account or device was involved and what actions were taken. " +
              "Distinguish observed facts from assumptions, and do not erase evidence or experiment with suspicious files without guidance. " +
              "Organizations should acknowledge reports, provide constructive feedback and use incident trends to improve both security controls and employee training."
          }
        ],

        signals: [
          "A suspicious action has occurred, even if its impact is unknown",
          "Users hesitate to report because of embarrassment or fear",
          "Unclear reporting instructions delay security-team response",
          "Repeated incidents indicate a possible training or process weakness"
        ],

        caseTitle: "Case Study: Reporting an Accidental Click",

        case:
          "An employee accidentally opens a suspicious attachment. Nothing unusual appears on the screen, and the employee worries that reporting it could lead to criticism.",

        question:
          "Which action best supports organizational security?",

        options: [
          "Report the event immediately, describing the attachment and actions taken",
          "Stay silent unless the device visibly stops working",
          "Delete the message and tell coworkers that everything is safe"
        ],

        answer: 0,

        explanation:
          "Early, factual reporting enables investigation and containment even when no visible damage has occurred. A supportive response encourages future reporting."
      },

      {
        title: "Pretexting in remote IT support",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Recognize fabricated IT-support identities and verify requests for authentication or remote-device access.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Pretexting is a social-engineering technique in which an attacker invents a believable identity, role or situation to obtain information or access. " +
              "In remote IT-support scams, the attacker may claim that a device requires urgent maintenance, an account must be repaired or a security update has failed. " +
              "The attacker may know the organization's name, employee role or help-desk terminology. Such details can be discovered publicly and do not prove identity. " +
              "A support-related request becomes especially dangerous when it asks users to reveal authentication codes, install remote-access software or approve an unexpected session."
          },
          {
            heading: "Threat Analysis",
            body:
              "A caller introduces themselves as a help-desk technician and says the employee's account is blocked. " +
              "They ask for a one-time code sent to the employee's phone, claiming it is needed to complete an identity check. " +
              "The code may actually be an authentication factor that enables account access. " +
              "The caller's knowledge of the company name and employee department does not establish authorization. " +
              "Continuing to verify the claim exclusively through the same caller preserves the attacker's control of the conversation."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Do not share passwords, recovery codes or one-time authentication codes with an unexpected caller. " +
              "End the interaction politely and contact the organization's official support team using a previously verified number or portal. " +
              "Approve remote-access sessions only through established procedures and when you have confirmed the technician's identity and the work being performed. " +
              "Report suspicious calls, messages or remote-support requests through the approved security channel."
          }
        ],

        signals: [
          "Unsolicited requests for passwords or authentication codes",
          "Pressure to install remote-access tools immediately",
          "A caller claiming IT authority without independent verification",
          "Requests to bypass documented support procedures"
        ],

        caseTitle: "Case Study: The Verification Code",

        case:
          "A caller claims to be from university IT support and correctly names your department. During the call, you receive a login verification code. The caller asks you to read it aloud.",

        question:
          "Which response is most appropriate?",

        options: [
          "Share the code because the caller knows your department",
          "Refuse to share the code and contact official IT support independently",
          "Approve any pending login request to finish the call"
        ],

        answer: 1,

        explanation:
          "One-time authentication codes should not be disclosed to unsolicited callers. Publicly available organizational details cannot verify the caller's identity."
      }
    ]
  },

  // ==========================================
  // MODULE 04 — MALWARE PROTECTION BASICS
  // ==========================================

  {
    id: "malware",
    level: "beginner",
    category: "ENDPOINT SECURITY",
    title: "Malware Protection Basics",
    subtitle: "Understand malicious software and protect devices",
    tint: "blue",
    duration: "36 min",

    outcomes: [
      "Recognize common malware delivery methods and unsafe download practices.",
      "Assess suspicious attachments and requests to enable macros.",
      "Explain why protected, tested backups are essential for recovery."
    ],

    lessons: [
      {
        title: "How malware reaches endpoints",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Describe common malware infection paths and select safer software-installation practices.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Malware is software or code designed to perform malicious actions, such as stealing information, disrupting operations or giving an attacker unauthorized access. " +
              "Examples include ransomware, spyware, information stealers and some forms of remote-access malware. " +
              "Malware may reach devices through deceptive downloads, malicious attachments, compromised websites, vulnerable software or tampered installation packages. " +
              "Not every infection requires a user to click a link; attackers can also exploit unpatched vulnerabilities. " +
              "Understanding the delivery method helps users recognize exposure and select appropriate preventive controls."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee searches for a free PDF editor and finds a download website that imitates a reputable vendor. " +
              "The installer looks legitimate but may contain additional malicious components. " +
              "Running unverified software can expose files, browser sessions or account credentials. " +
              "A familiar product name, positive-looking webpage or installation wizard does not establish that the software came from the authorized distributor."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Install applications and updates through authorized organizational tools, official vendor websites or approved app stores. " +
              "Keep operating systems, browsers and applications supported and updated to reduce exposure to known vulnerabilities. " +
              "Use endpoint protection and avoid disabling security features to complete an installation. " +
              "Treat unexpected installers and software warnings as reasons to pause. " +
              "If suspicious software has already run, stop experimenting and notify the responsible security team according to the incident-response procedure."
          }
        ],

        signals: [
          "Unofficial software download or update sources",
          "Unexpected requests to disable security protection",
          "Installation packages whose origin cannot be verified",
          "Unusual device activity following an untrusted installation"
        ],

        caseTitle: "Case Study: An Unofficial Software Update",

        case:
          "A student receives a message offering a required video-conferencing update from an unfamiliar download site. The website says antivirus protection must be disabled before installation.",

        question:
          "What is the safest response?",

        options: [
          "Disable antivirus temporarily and install the update",
          "Ask another student to run the installer first",
          "Use the application's official update mechanism or an approved software source"
        ],

        answer: 2,

        explanation:
          "Authorized update channels reduce the risk of installing tampered software. Disabling security controls to run an unverified installer increases exposure."
      },

      {
        title: "Safe attachments and macro controls",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Evaluate unexpected email attachments and explain the risks of enabling active document content.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Email attachments can contain ordinary documents, executable files or active content that performs additional actions. " +
              "Some office documents support macros, which are programs used to automate tasks. Macros can be useful in legitimate workflows, but malicious documents may attempt to run harmful code when users enable active content. " +
              "Attackers frequently disguise files as invoices, delivery documents, job applications or administrative notices. " +
              "A familiar file extension, company logo or plausible business story does not guarantee safety. " +
              "The risk depends on the file's origin, content, enabled features and the protections applied by the device."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee receives an unexpected invoice attachment. The document displays a warning that its contents cannot be viewed until macros are enabled. " +
              "The sender claims payment will be delayed if the employee does not follow the instruction. " +
              "This combines a business pretext with pressure to activate a potentially dangerous feature. " +
              "The invoice may be fraudulent even if it resembles a document from a known supplier. " +
              "Enabling macros is not an appropriate method of proving the file's authenticity."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Verify unexpected attachments through a known contact channel before opening or processing them. " +
              "Follow the organization's policy for handling documents and active content. " +
              "Do not enable macros or bypass security warnings solely because a received document requests it. " +
              "Use approved document-viewing tools, endpoint protections and appropriate software updates. " +
              "If an attachment was opened and potentially harmful content executed, report the event immediately and follow authorized incident-response instructions."
          }
        ],

        signals: [
          "Unsolicited attachments with urgent business claims",
          "Instructions to enable macros or active content",
          "Password-protected files with an unclear purpose",
          "Requests to bypass document-security warnings"
        ],

        caseTitle: "Case Study: An Invoice Requiring Macros",

        case:
          "An employee receives an unexpected spreadsheet titled 'Outstanding Invoice'. A note inside states that macros must be enabled to display the payment details.",

        question:
          "Which action best follows secure document-handling practice?",

        options: [
          "Verify the invoice through a known supplier contact and follow company policy without enabling untrusted macros",
          "Enable the macros because spreadsheets are not executable programs",
          "Forward the attachment to colleagues so they can enable the macros"
        ],

        answer: 0,

        explanation:
          "Macros can execute code and should not be enabled based on instructions from an unverified document. Independent verification and approved handling procedures are safer."
      },

      {
        title: "Backups and recovery readiness",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Explain how protected backups, recovery testing and backup isolation reduce the consequences of data loss and ransomware.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A backup is a recoverable copy of data or system information maintained to support restoration after deletion, corruption, device failure or a security incident. " +
              "Backups improve resilience only when the copies are trustworthy, appropriately protected and restorable. " +
              "If every backup is continuously accessible from the same compromised environment, an attacker may be able to delete or encrypt the copies as well as the original files. " +
              "Offline or immutable backup copies can reduce this risk when properly configured. " +
              "Recovery readiness also requires documented responsibilities, tested restoration procedures and recovery objectives suited to the organization's needs."
          },
          {
            heading: "Threat Analysis",
            body:
              "An organization performs daily backups to a network folder that every administrator can modify. " +
              "During a ransomware incident, an attacker obtains privileged access and deletes the accessible backup copies before encrypting production files. " +
              "Although backups were created regularly, the recovery process fails because the copies were not adequately protected. " +
              "Backup frequency alone does not demonstrate that restoration will succeed."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Maintain protected backup copies according to an approved backup policy, including appropriate offline or immutable copies where needed. " +
              "Restrict who can modify or delete backups, and keep backup administration appropriately separated from routine access. " +
              "Perform scheduled restoration tests to confirm that data can actually be recovered. " +
              "Document recovery priorities and expected recovery times, and monitor backup failures. " +
              "During a suspected ransomware incident, report the event and follow coordinated recovery procedures instead of independently restoring potentially compromised files."
          }
        ],

        signals: [
          "Backups accessible from the same compromised accounts",
          "No recent successful restoration tests",
          "Missing or failed backup jobs",
          "Lack of documented recovery responsibilities"
        ],

        caseTitle: "Case Study: Untested Network Backups",

        case:
          "A small organization backs up important files each night, but all copies remain writable from the production network. Nobody has tested restoring them during the last year.",

        question:
          "Which improvement most directly increases recovery resilience?",

        options: [
          "Create more copies in the same writable folder without changing access",
          "Protect isolated or immutable backup copies and regularly test restoration",
          "Assume that nightly backup completion messages prove recoverability"
        ],

        answer: 1,

        explanation:
          "Protected copies reduce the chance that an attacker can destroy every backup, while restoration tests provide evidence that recovery procedures work."
      }
    ]
  },

  // NEXT: MODULE 05 — SAFE BROWSING & MOBILE APPS

  // ==========================================
  // MODULE 05 — SAFE BROWSING & MOBILE APPS
  // ==========================================

  {
    id: "safe-web",
    level: "beginner",
    category: "WEB & MOBILE SECURITY",
    title: "Safe Browsing & Mobile Apps",
    subtitle: "Protect browsing sessions and mobile applications",
    tint: "teal",
    duration: "36 min",

    outcomes: [
      "Recognize the difference between a website's appearance and its verified identity.",
      "Evaluate browser-extension permissions and reduce unnecessary access to browsing data.",
      "Assess mobile-app permissions and apply safer installation and privacy practices."
    ],

    lessons: [
      {
        title: "Browser trust boundaries",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Explain how browser origins establish website boundaries and recognize when a familiar-looking page is hosted on an untrusted domain.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A web browser allows users to access websites, applications and online services, but the visual appearance of a page does not establish its identity. " +
              "Browsers use the concept of an origin, defined by the scheme, hostname and port, to separate web content from different sources. " +
              "The same-origin policy helps prevent a page from freely reading protected data belonging to another origin, although applications can deliberately permit certain cross-origin interactions. " +
              "These technical boundaries do not prevent an attacker from creating a convincing imitation of a legitimate login page. " +
              "Users must distinguish the website they intended to visit from the actual destination displayed in the browser. " +
              "A familiar logo, professional layout or HTTPS connection does not, by itself, prove that a website belongs to the claimed organization."
          },
          {
            heading: "Threat Analysis",
            body:
              "A student searches for the university learning portal and selects a sponsored-looking search result. " +
              "The page displays the university logo and a familiar login form, but the address belongs to an unrelated domain. " +
              "The attacker controls the imitation page and may collect credentials entered into the form. " +
              "The browser may correctly protect the genuine university website from direct cross-origin access while still allowing the student to interact with the fraudulent page. " +
              "This illustrates the difference between browser isolation and user verification: technical browser protections do not automatically determine whether a website's business identity is genuine."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Navigate to sensitive services using a trusted bookmark, an approved application or an independently verified address. " +
              "Before entering credentials, inspect the hostname in the browser address bar and confirm that it matches the organization's verified domain. " +
              "Treat unexpected redirects, unfamiliar login destinations and requests to reauthenticate as reasons to pause. " +
              "Keep the browser and operating system updated, and do not bypass certificate or security warnings without authorized technical guidance. " +
              "If credentials were submitted to a suspicious page, use the legitimate service to secure the account and report the event promptly."
          }
        ],

        signals: [
          "A familiar login page appears on an unexpected hostname",
          "A search result or message redirects to a different sign-in domain",
          "A certificate or browser security warning is ignored",
          "A website unexpectedly requests account credentials or sensitive information"
        ],

        caseTitle:
          "Case Study: A Familiar Portal on an Unfamiliar Domain",

        case:
          "A student searches for the university's online learning platform. A search result opens a page with the correct university logo and familiar colors. However, the address bar displays https://student-portal-access.example.test instead of the university's known domain. The page requests the student's password.",

        question:
          "Which observation is most important for evaluating the page's identity?",

        options: [
          "The website has the same colors as the official portal",
          "The login form looks identical to the university's normal form",
          "The hostname differs from the independently verified university domain"
        ],

        answer: 2,

        explanation:
          "A website's appearance can be copied. The hostname identifies the destination the browser is actually contacting. An unexpected domain must be verified independently before credentials are entered."
      },

      {
        title: "Malicious extensions",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Identify the risks associated with browser-extension permissions and decide when an extension's requested access is excessive.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Browser extensions are small software components that add features such as translation, password management, accessibility tools or productivity functions. " +
              "Because extensions operate within the browser environment, some request permission to read or change information on websites, inspect tabs, interact with downloads or access browsing history. " +
              "Permissions determine the capabilities an extension may exercise; they do not guarantee that the extension will use those capabilities safely. " +
              "A malicious or compromised extension may collect sensitive information, modify webpages, track browsing activity or interfere with user interactions. " +
              "The principle of least privilege means granting only the access necessary for a legitimate function. " +
              "An extension published through an official store is not automatically trustworthy, since malicious products and compromised updates can sometimes pass through distribution channels."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee installs an extension advertised as a simple tool for changing the browser's background color. " +
              "During installation, it requests permission to read and change data on all websites, access browsing history and manage downloads. " +
              "These capabilities appear broader than the extension's advertised function requires. " +
              "If the extension is malicious or its publisher account is later compromised, the granted permissions may increase the amount of information exposed. " +
              "A high download count or polished description may provide useful context, but neither proves that the requested permissions are justified."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Install only extensions that provide a necessary and clearly understood function. " +
              "Review the publisher, requested permissions, recent updates and organizational approval requirements before installation. " +
              "Prefer extensions that request limited access, such as permission for specific websites or access only when explicitly activated, where supported. " +
              "Remove extensions that are no longer needed and periodically review installed extensions for unexpected permission changes. " +
              "On managed devices, follow the organization's approved extension policy and report suspicious browser behavior or unexpected extension installations."
          }
        ],

        signals: [
          "An extension requests access unrelated to its advertised purpose",
          "Permission requests expand unexpectedly after an update",
          "An unfamiliar extension appears without deliberate installation",
          "The publisher or software provenance cannot be established"
        ],

        caseTitle:
          "Case Study: A Browser Theme with Extensive Permissions",

        case:
          "A user finds a browser extension that promises to change the appearance of the browser's new-tab page. Before installation, it requests permission to read and modify data on every website, including university email and banking pages.",

        question:
          "What is the most appropriate security decision?",

        options: [
          "Avoid granting unnecessary permissions and look for a safer, limited-permission alternative",
          "Accept every permission because the extension is listed in an official store",
          "Install the extension and assume it cannot access sensitive pages"
        ],

        answer: 0,

        explanation:
          "The requested permissions are broader than the advertised purpose appears to require. Reviewing necessity and limiting access reduces the consequences of a malicious or compromised extension."
      },

      {
        title: "Mobile app permissions",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Evaluate mobile-app permission requests and apply the principle of least privilege to protect personal information.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Mobile operating systems use application permissions to control access to sensitive resources such as the camera, microphone, contacts, files and location. " +
              "Permissions allow an application to perform specific functions, but granting unnecessary access may expose personal information or create opportunities for misuse. " +
              "Different applications legitimately require different permissions: a navigation application may need location access, while a calculator normally does not need contacts or microphone access. " +
              "Modern platforms may support limited access, such as approximate location, selected photos or permission only while the application is in use. " +
              "Permission decisions should consider an application's actual purpose, the access it requests and the level of trust in its developer."
          },
          {
            heading: "Threat Analysis",
            body:
              "A user installs a flashlight application that immediately requests access to contacts, microphone and precise location. " +
              "These permissions do not appear necessary for the application's advertised purpose. " +
              "If granted, they may allow the application to access more information than the user intended, subject to operating-system permission controls. " +
              "Even when a request appears during normal installation, the user should not assume that every permission is required. " +
              "Excessive data collection can create privacy exposure even without evidence that the application contains malware."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Install applications from trusted, approved sources and review the developer, purpose and requested permissions. " +
              "Grant permissions only when they are necessary for a feature you intend to use. " +
              "Where the operating system supports it, prefer limited or temporary access instead of unrestricted background access. " +
              "Periodically review permissions in the device's privacy settings and revoke those no longer needed. " +
              "Keep applications and the operating system updated, and remove unfamiliar or unnecessary applications. " +
              "If an application requests sensitive access without a reasonable explanation, deny the request and evaluate whether the application should remain installed."
          }
        ],

        signals: [
          "A simple app requests unrelated sensitive permissions",
          "An app requests continuous background location without a clear purpose",
          "Permission requests change unexpectedly after an update",
          "The app's advertised function does not explain its data access"
        ],

        caseTitle:
          "Case Study: A Calculator Asking for Personal Data",

        case:
          "A student installs a basic calculator application. On first launch, the app requests access to contacts, microphone and precise location. The student only wants to perform mathematical calculations.",

        question:
          "Which decision best protects the student's privacy?",

        options: [
          "Grant every permission to ensure the calculator works",
          "Deny unnecessary permissions and evaluate whether the application is trustworthy",
          "Grant microphone access because all mobile apps need it"
        ],

        answer: 1,

        explanation:
          "A calculator does not ordinarily require contacts, microphone or precise location to perform basic calculations. Denying unnecessary access follows the principle of least privilege."
      }
    ]
  },

  // ==========================================
  // MODULE 06 — PRIVACY & PUBLIC WI-FI
  // ==========================================

  {
    id: "privacy-basics",
    level: "beginner",
    category: "PRIVACY & CONNECTIVITY",
    title: "Privacy & Public Wi-Fi",
    subtitle: "Protect sensitive information and use networks safely",
    tint: "violet",
    duration: "36 min",

    outcomes: [
      "Classify information according to sensitivity and apply suitable handling controls.",
      "Explain data minimization and reduce unnecessary collection or exposure of personal information.",
      "Recognize fraudulent wireless networks and verify network identity before connecting."
    ],

    lessons: [
      {
        title: "Data classification",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Distinguish common information-sensitivity levels and choose appropriate storage, access and sharing controls.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Data classification is the process of categorizing information according to its sensitivity, value and handling requirements. " +
              "Organizations use classification schemes to determine who may access information, where it may be stored and how it should be shared or protected. " +
              "A simple scheme may distinguish public information, internal information and confidential or restricted information, although exact labels vary between organizations. " +
              "Public information is approved for open distribution. Internal information is intended for authorized organizational use. Confidential information may include customer records, student data, financial reports or other information requiring stronger access controls. " +
              "Classification helps apply proportionate safeguards; it is not sufficient merely to label a file if the storage and permissions do not reflect its sensitivity."
          },
          {
            heading: "Threat Analysis",
            body:
              "A university researcher prepares a spreadsheet containing student names, identification numbers and academic results. " +
              "The researcher uploads the file into a cloud folder configured so that anyone with the link can view its contents. " +
              "Although the folder was created for convenient collaboration, the permissions are not appropriate for identifiable student information. " +
              "Anyone who obtains the link may be able to access the dataset without being an authorized participant. " +
              "The security problem results from a mismatch between the sensitivity of the data and the access controls applied to it."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Identify the classification of information before storing, transmitting or sharing it. " +
              "Follow the organization's information-handling policy, including approved storage locations and sharing methods. " +
              "Restrict access to authorized people who need the information for a legitimate purpose, and review permissions when a project or collaboration changes. " +
              "Use appropriate encryption, retention and disposal controls where required by policy and risk. " +
              "Before sharing a file, verify recipients and check whether the link is restricted, organization-wide or publicly accessible. " +
              "Report accidental exposure promptly through the approved security or privacy channel."
          }
        ],

        signals: [
          "Sensitive records are stored in publicly accessible locations",
          "Sharing permissions are broader than the intended audience",
          "A file containing personal data has no clear handling classification",
          "Recipients or access rights have not been reviewed"
        ],

        caseTitle:
          "Case Study: A Student Research Dataset",

        case:
          "A research assistant must share a spreadsheet containing identifiable student records with two authorized supervisors. The current cloud sharing option is set to 'Anyone with the link can view'.",

        question:
          "Which action best matches the sensitivity of the dataset?",

        options: [
          "Keep the public-link setting because only the supervisors know the link",
          "Publish the dataset and ask recipients not to redistribute it",
          "Restrict access to the authorized supervisors through approved institutional sharing controls"
        ],

        answer: 2,

        explanation:
          "Identifiable student records require access appropriate to their sensitivity. Restricting permissions to authorized recipients is more reliable than assuming a public link will remain private."
      },

      {
        title: "Data minimization and purpose",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Explain the principles of data minimization and purpose limitation and identify unnecessary personal-data collection.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Data minimization means collecting and processing only the personal information that is adequate, relevant and necessary for a defined purpose. " +
              "Purpose limitation means that personal information should be collected for specified, legitimate purposes and not reused incompatibly without an appropriate basis. " +
              "These principles reduce the amount of data exposed if an account, application or database is compromised. " +
              "For example, a newsletter registration normally needs an email address but does not ordinarily require a passport scan or full residential history. " +
              "Data minimization also relates to how long information is retained and who can access it. " +
              "The precise legal obligations depend on the applicable jurisdiction, but limiting unnecessary personal information is a valuable general privacy and security practice."
          },
          {
            heading: "Threat Analysis",
            body:
              "A university club creates an online form for students to register for a public workshop. " +
              "The form requests full name, email address, passport number, home address, birth date and a copy of an identity document. " +
              "Most of these fields are unrelated to the registration purpose. " +
              "Collecting them increases the consequences of a data breach and creates additional obligations for storage, access, retention and deletion. " +
              "The fact that participants willingly complete the form does not automatically establish that every requested field is necessary."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Define the purpose of data collection before creating a form, database or application feature. " +
              "For each requested field, determine whether it is genuinely necessary to achieve that purpose. " +
              "Remove unnecessary fields, avoid collecting sensitive identifiers without a justified need and communicate the purpose clearly to users. " +
              "Restrict access, retain data only as long as necessary under applicable requirements and delete it securely when no longer needed. " +
              "Where appropriate, use aggregated or less identifiable information instead of detailed personal records. " +
              "Follow organizational privacy policies and applicable legal requirements when handling personal data."
          }
        ],

        signals: [
          "Forms request identifiers unrelated to the service",
          "Personal information is collected without a defined purpose",
          "Data is kept indefinitely without a retention justification",
          "More employees or applications can access the information than necessary"
        ],

        caseTitle:
          "Case Study: Registration for a University Workshop",

        case:
          "A student association is preparing a registration form for a free cybersecurity workshop. Attendance requires only a name and contact email, but the proposed form also requests passport number, full home address and a photograph of an identity document.",

        question:
          "What should the organizers do before publishing the form?",

        options: [
          "Remove fields that are not necessary for workshop registration",
          "Collect all information because it may become useful later",
          "Keep the fields and promise not to look at the extra information"
        ],

        answer: 0,

        explanation:
          "Data minimization requires limiting collection to information necessary for the stated purpose. Unnecessary personal information increases privacy exposure and handling responsibilities."
      },

      {
        title: "Public Wi-Fi and evil twins",
        duration: "12 min",
        level: "BEGINNER",

        objective:
          "Recognize evil-twin wireless networks and apply safe practices when connecting to public Wi-Fi.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Public Wi-Fi networks provide convenient connectivity in places such as airports, hotels, libraries and cafés, but their identity and security configuration may be difficult to verify. " +
              "An evil-twin attack occurs when an attacker creates a fraudulent wireless network that imitates a legitimate network's name or appearance. " +
              "Users may connect because the network name seems familiar or the signal is strong. " +
              "Depending on the configuration and traffic involved, an attacker-controlled network may expose traffic metadata, attempt redirection, display deceptive login pages or interfere with network access. " +
              "HTTPS protects the confidentiality and integrity of properly secured connections, but it does not make an untrusted Wi-Fi network legitimate. " +
              "A VPN can provide additional protection for relevant traffic, although it does not prevent every phishing or device-security risk."
          },
          {
            heading: "Threat Analysis",
            body:
              "A traveler arrives at an airport and sees two available networks named 'Airport_Free_WiFi' and 'Airport-Free-WiFi'. " +
              "One has a stronger signal and opens a webpage asking the user to sign in with an email password. " +
              "The similar names do not establish which network is authorized, and the signal strength provides no reliable evidence of legitimacy. " +
              "A fraudulent access point could use the familiar name to attract connections and direct users toward a deceptive portal. " +
              "The appropriate response is to verify the correct network through an independent, authorized source rather than guessing."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Confirm the official network name and connection instructions with airport staff, venue signage or another independently trusted source. " +
              "Avoid joining unfamiliar networks solely because they are open or have a strong signal. " +
              "Disable automatic connection to unknown networks where practical, and forget networks that are no longer needed. " +
              "Use HTTPS-enabled websites and respect certificate warnings rather than bypassing them. " +
              "For sensitive activity, prefer a trusted mobile connection or an organization-approved VPN when appropriate. " +
              "Do not enter account passwords into unexpected captive portals without verifying the service and purpose of the request."
          }
        ],

        signals: [
          "Several networks imitate the same venue name",
          "A captive portal unexpectedly requests unrelated account credentials",
          "The wireless network name cannot be verified through an official source",
          "A familiar website displays certificate warnings after connecting"
        ],

        caseTitle:
          "Case Study: Two Airport Wi-Fi Networks",

        case:
          "At an airport, a traveler finds two similarly named free Wi-Fi networks. One has a stronger signal and immediately asks for the traveler's university email password before providing access. The traveler does not know which network is official.",

        question:
          "What is the safest way to proceed?",

        options: [
          "Choose the network with the strongest signal and enter the password",
          "Verify the official network through airport staff or an authorized source before connecting",
          "Connect to both networks and compare which login page looks more professional"
        ],

        answer: 1,

        explanation:
          "Network names and signal strength do not establish authenticity. Independent verification reduces the chance of joining an attacker-controlled access point or submitting credentials to a deceptive portal."
      }
    ]
  },

  // ==========================================
  // END OF LEVEL 1 — BEGINNER
  // NEXT: LEVEL 2 — INTERMEDIATE
  // ==========================================

  // ==========================================
  // LEVEL 2 — INTERMEDIATE
  // MODULE 07 — EMAIL FRAUD INVESTIGATION
  // ==========================================

  {
    id: "email-fraud",
    level: "intermediate",
    category: "EMAIL INVESTIGATION",
    title: "Email Fraud Investigation",
    subtitle: "Investigate advanced email threats and deceptive requests",
    tint: "blue",
    duration: "45 min",

    outcomes: [
      "Interpret SPF, DKIM and DMARC results without confusing authentication with message safety.",
      "Investigate QR-code phishing and fraudulent collaboration-platform invitations.",
      "Recognize business email compromise and verify sensitive financial requests."
    ],

    lessons: [
      {
        title: "Email authentication: SPF, DKIM and DMARC",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Explain the distinct roles of SPF, DKIM and DMARC, interpret authentication evidence and identify the limitations of email authentication.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Email authentication provides technical mechanisms for evaluating whether a message is associated with authorized sending infrastructure or an authenticated domain. " +
              "Sender Policy Framework (SPF) allows a domain owner to publish which servers are authorized to send mail using that domain in the SMTP envelope identity. " +
              "DomainKeys Identified Mail (DKIM) uses a cryptographic signature to associate selected email headers and message content with a signing domain. " +
              "Domain-based Message Authentication, Reporting and Conformance (DMARC) checks whether an SPF-authenticated or DKIM-signing domain aligns with the domain visible in the From header. " +
              "DMARC also enables domain owners to publish handling policies and receive reports. " +
              "These mechanisms help detect some forms of domain spoofing, but they do not establish that every authenticated message is harmless. " +
              "A malicious sender may authenticate mail from a domain they control, and legitimate accounts may be compromised."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee receives a message displaying the name of a familiar supplier and requesting an immediate invoice payment. " +
              "The visible From domain claims to represent the supplier, but the authentication results show that SPF did not produce an aligned pass and no aligned DKIM signature was validated. " +
              "A DMARC failure is therefore possible, depending on the complete authentication results and domain policy. " +
              "This provides evidence that the claimed From domain was not authenticated by DMARC; it does not by itself identify the attacker or prove which business request is legitimate. " +
              "Investigators should distinguish authentication failure from content-based suspicion, consider forwarding and mailing-list behavior, and avoid treating a DMARC pass as proof that payment instructions are authorized."
          },
          {
            heading: "Defensive Strategy",
            body:
              "When authorized to investigate, review the full message headers and the receiving mail system's Authentication-Results field. " +
              "Identify the visible From domain, the SPF-authenticated SMTP identity and the DKIM signing domain. " +
              "Determine whether SPF or DKIM passed with appropriate alignment for DMARC. " +
              "Consider the sending infrastructure, message context, links and requested actions before forming a conclusion. " +
              "Verify sensitive instructions through an independently trusted contact method, especially when payments or confidential data are involved. " +
              "Report suspicious messages using approved procedures rather than relying solely on an authentication pass or failure."
          }
        ],

        signals: [
          "The visible From domain differs from authenticated domains",
          "SPF or DKIM results fail to provide DMARC alignment",
          "An authenticated message still requests an unusual sensitive action",
          "Sender identity and business context conflict with verified information"
        ],

        caseTitle:
          "Case Study: Authenticated Email with a Suspicious Payment Request",

        case:
          "An accounts-payable employee receives an email from billing@vendor-notices.example. SPF, DKIM and DMARC all pass for that domain. The email claims to represent an established supplier and asks for an urgent change of bank account. The verified supplier normally communicates from a different domain.",

        question:
          "What is the most accurate conclusion?",

        options: [
          "DMARC passing proves the payment request is authorized",
          "The authenticated domain may be controlled by the sender, but the supplier's identity and payment request still require independent verification",
          "SPF passing proves that the visible company name is genuine"
        ],

        answer: 1,

        explanation:
          "Authentication confirms specific technical relationships between a message and its domains. It does not establish that the sender represents the claimed business or that a financial request is authorized. Verify using previously trusted supplier contact details."
      },

      {
        title: "QR phishing and collaboration-app lures",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Analyze QR-code phishing and collaboration-platform impersonation, including how trusted interfaces can deliver untrusted destinations.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "QR phishing, sometimes called quishing, uses QR codes to direct users toward deceptive websites or other attacker-selected actions. " +
              "Because a QR code visually hides the destination, the user may not recognize a suspicious hostname before scanning it. " +
              "Attackers may place QR codes inside PDF files, email messages, printed notices or shared documents. " +
              "Collaboration platforms introduce another attack surface: fraudulent meeting invitations, shared-document notifications and external chat messages can imitate ordinary workplace workflows. " +
              "A message delivered through a familiar platform does not automatically make its contents, sender identity or linked destination trustworthy. " +
              "The important trust boundary is between the platform displaying the content and the independent service or action requested by that content."
          },
          {
            heading: "Threat Analysis",
            body:
              "A university employee receives a PDF that appears to come from the IT department. " +
              "The document states that an account-security update requires scanning a QR code with a phone within ten minutes. " +
              "After scanning, the phone opens a sign-in page resembling the institution's identity provider. " +
              "The attack shifts the user from a document viewed on one device to an external website opened on another. " +
              "This may make it harder to inspect the original message and the final URL together. " +
              "The PDF's branding, the QR code and the familiar login design do not demonstrate that the destination is authorized."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Treat QR codes and external collaboration links as unverified destinations until their purpose and ownership have been established. " +
              "If a device offers a URL preview before opening a QR destination, inspect the complete hostname and avoid unfamiliar authentication sites. " +
              "For account-related instructions, navigate independently to the official service instead of using the scanned link. " +
              "Confirm unexpected document-sharing or meeting requests using established communication channels. " +
              "Follow organizational guidance for external collaboration and report suspicious invitations or QR-based login requests. " +
              "Do not enter credentials or approve authentication prompts because a document or chat message claims that action is mandatory."
          }
        ],

        signals: [
          "A QR code is used to request unexpected account verification",
          "A document directs users away from official identity-provider workflows",
          "An unfamiliar external contact creates a sensitive sharing request",
          "A collaboration notification links to an unrelated authentication domain"
        ],

        caseTitle:
          "Case Study: A QR Code in a Shared Security Notice",

        case:
          "A university staff member receives a shared document titled 'Mandatory Account Security Review'. It contains a QR code leading to an unfamiliar login domain and claims that the staff member must complete verification within ten minutes.",

        question:
          "Which response best addresses the security risk?",

        options: [
          "Open the official account portal independently and verify the claimed requirement with IT support",
          "Scan the QR code because a document cannot contain a malicious destination",
          "Enter credentials after checking that the QR landing page has an HTTPS padlock"
        ],

        answer: 0,

        explanation:
          "The QR code hides an attacker-selected destination. A familiar document or HTTPS connection does not establish the authenticity of the requested login. Independent verification avoids trusting the supplied link."
      },

      {
        title: "Business email compromise and verification",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Recognize business email compromise techniques and apply independent verification controls to financial and sensitive-data requests.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Business Email Compromise (BEC) is a form of fraud in which attackers impersonate or misuse business communication identities to influence financial transactions or obtain sensitive information. " +
              "An attacker may register a lookalike domain, spoof a display name or gain control of a genuine employee or supplier mailbox. " +
              "BEC commonly involves invoice redirection, unexpected banking-detail changes, executive impersonation or requests for confidential documents. " +
              "Unlike some phishing campaigns, a BEC message may contain no malicious attachment or link. " +
              "Its purpose may be to persuade an employee to make a legitimate-looking but unauthorized business decision. " +
              "Consequently, technical email filtering alone cannot replace transaction verification and separation of duties."
          },
          {
            heading: "Threat Analysis",
            body:
              "A purchasing department regularly pays an established supplier. " +
              "Shortly before a scheduled payment, an email appears within an existing conversation and asks the department to transfer the amount to a new bank account. " +
              "The message uses realistic invoice details and a familiar writing style. " +
              "The request may originate from a compromised mailbox, making the sender address and conversation history appear credible. " +
              "The security-critical change is not the existence of the invoice but the unexpected modification of payment instructions. " +
              "Verifying the change only by replying within the same email thread may expose the verification process to the attacker."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Apply a documented verification process to changes in banking details, payment beneficiaries and other high-impact business instructions. " +
              "Use previously verified contact information rather than telephone numbers or links supplied in the suspicious message. " +
              "Require appropriate authorization and separation of duties for sensitive transactions. " +
              "Treat unexpected urgency, secrecy or requests to bypass approval steps as reasons for additional verification. " +
              "When BEC is suspected, pause the transaction, notify the responsible finance and security teams and preserve relevant communications under organizational procedures. " +
              "If a fraudulent transfer has already occurred, escalate immediately so the organization can contact its financial institution and incident-response team."
          }
        ],

        signals: [
          "An unexpected change to supplier banking information",
          "Urgent instructions that bypass established payment approval",
          "A request arriving from a lookalike or compromised business mailbox",
          "Financial changes that are verified only through the requesting email"
        ],

        caseTitle:
          "Case Study: A Supplier Changes Its Bank Account",

        case:
          "An employee receives an email within a genuine-looking supplier conversation. It requests payment to a new bank account and says the change must be completed before the end of the day. The message includes correct invoice details.",

        question:
          "Which control provides the strongest protection against this type of fraud?",

        options: [
          "Trust the request because the invoice information is correct",
          "Reply to the same email and ask whether the bank account has changed",
          "Confirm the change using previously verified supplier contact information and the organization's payment-approval process"
        ],

        answer: 2,

        explanation:
          "A compromised mailbox can contain legitimate conversation history and invoice details. Independent confirmation and transaction approval help prevent unauthorized payment redirection."
      }
    ]
  },

  // ==========================================
  // MODULE 08 — IDENTITY & SESSION SECURITY
  // ==========================================

  {
    id: "account-protection",
    level: "intermediate",
    category: "IDENTITY & ACCESS",
    title: "Identity & Session Security",
    subtitle: "Protect account recovery, authenticated sessions and shared devices",
    tint: "teal",
    duration: "45 min",

    outcomes: [
      "Evaluate account recovery as an alternative authentication pathway.",
      "Recognize session hijacking risks and choose appropriate session-revocation actions.",
      "Apply secure session-handling practices on shared or untrusted devices."
    ],

    lessons: [
      {
        title: "Account recovery as an attack path",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Identify how weak account-recovery procedures undermine authentication and explain why recovery must include appropriate identity verification.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Account recovery enables users to regain access when they lose a password, device or authentication factor. " +
              "Because recovery mechanisms can restore or replace credentials, they form part of the account's overall authentication security. " +
              "An attacker who cannot satisfy the normal sign-in requirements may instead target a weaker reset process. " +
              "Potential weaknesses include predictable recovery questions, unverified support calls, compromised recovery mailboxes and poorly controlled enrollment of new authenticators. " +
              "A secure system must balance usability with identity assurance: recovery should be accessible to legitimate users without providing an easier unauthorized path into their accounts. " +
              "High-impact recovery events may also require user notifications, additional review or restrictions on subsequent sensitive actions."
          },
          {
            heading: "Threat Analysis",
            body:
              "A caller contacts an organization's help desk and claims to have lost both a password and a registered authentication device. " +
              "The caller knows the employee's full name, job title and department, but cannot satisfy the organization's approved identity-verification procedure. " +
              "The caller then describes an urgent business meeting and asks the technician to disable MFA temporarily. " +
              "Publicly available personal details and a convincing explanation are insufficient to establish account ownership. " +
              "If support staff bypass verification, the attacker may enroll a new authenticator or reset credentials despite the strength of the ordinary login process."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Use documented recovery processes that verify account ownership at a level appropriate to the account's risk. " +
              "Do not disable MFA, reset passwords or enroll replacement authenticators solely because a caller sounds credible or distressed. " +
              "Route exceptional situations through authorized escalation procedures rather than informal shortcuts. " +
              "Protect recovery channels and send security notifications when credentials or authenticators are replaced, where supported. " +
              "Monitor unusual recovery activity and record relevant events for investigation. " +
              "Encourage users to configure approved recovery options before access is lost and to report unexpected recovery notifications."
          }
        ],

        signals: [
          "A requester cannot satisfy the approved recovery procedure",
          "Unexpected requests to disable or replace authentication factors",
          "Repeated recovery attempts from unfamiliar contexts",
          "Urgent pressure to bypass identity-verification controls"
        ],

        caseTitle:
          "Case Study: An Urgent MFA Reset Request",

        case:
          "A help-desk technician receives a call from someone claiming to be a senior employee who lost their authentication device. The caller knows accurate organizational details but fails the required identity checks and insists that MFA must be disabled immediately.",

        question:
          "What should the technician do?",

        options: [
          "Follow the approved recovery and escalation procedure without bypassing identity verification",
          "Disable MFA temporarily because the caller knows internal information",
          "Reset the account and ask the caller to verify identity afterward"
        ],

        answer: 0,

        explanation:
          "Account recovery is a security-sensitive authentication pathway. Public or organizational details do not establish account ownership, and urgency does not justify bypassing approved verification."
      },

      {
        title: "Session hijacking and device trust",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Explain how authenticated sessions may be abused and identify appropriate responses to suspected session compromise.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "After successful authentication, many applications create a session that allows subsequent requests without requiring the user to enter credentials each time. " +
              "A session may be represented by a cookie or another bearer token that the server accepts as evidence of an authenticated interaction. " +
              "If an attacker obtains a valid session token, they may be able to access the service without repeating the normal password and MFA steps, depending on the application's security controls. " +
              "Session exposure can result from malware, token theft, insecure storage, application vulnerabilities or other compromise paths. " +
              "Protective measures include secure token handling, appropriate session expiration, reauthentication for sensitive actions, device monitoring and effective session revocation. " +
              "Changing a password does not necessarily invalidate every previously issued session."
          },
          {
            heading: "Threat Analysis",
            body:
              "A user changes their account password after receiving a suspicious login notification. " +
              "Later, the account's security page still shows a session associated with an unfamiliar device. " +
              "Possible explanations include an unauthorized authenticated session, incorrect device identification or another account-security event. " +
              "The observation requires investigation rather than an automatic conclusion. " +
              "If the session is malicious and remains valid, the password change alone may not remove the attacker's access. " +
              "The account's session-management and token-revocation capabilities therefore matter during recovery."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Review active devices and session history through the legitimate application's security settings. " +
              "Revoke unfamiliar or suspicious sessions using supported account controls, especially when compromise is suspected. " +
              "Change exposed credentials, review registered authentication methods and check for unauthorized account modifications. " +
              "Report suspected session theft or malware through the organization's incident-response process. " +
              "For application administrators, enforce secure cookie attributes, appropriate expiration, server-side invalidation and risk-based reauthentication where relevant. " +
              "Do not assume that a password reset alone guarantees termination of every active session."
          }
        ],

        signals: [
          "An unfamiliar session or device appears in account activity",
          "Account actions occur without the user's knowledge",
          "Session access persists unexpectedly after credential changes",
          "Security settings or registered authenticators are modified without authorization"
        ],

        caseTitle:
          "Case Study: An Unknown Session After Password Reset",

        case:
          "An employee changes their password after a suspected phishing incident. The account-management portal still lists an active session from an unfamiliar device. The service provides a feature to revoke active sessions.",

        question:
          "What is the most appropriate next step?",

        options: [
          "Ignore the session because the password was changed",
          "Review and revoke the suspicious session, examine account activity and report the possible compromise",
          "Share the new password with coworkers so they can help investigate"
        ],

        answer: 1,

        explanation:
          "Some applications preserve sessions after a password reset. Reviewing and revoking suspicious sessions helps contain possible unauthorized access while the incident is investigated."
      },

      {
        title: "Session management on shared devices",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Evaluate authentication and session risks on shared computers and apply appropriate sign-out and device-use practices.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Shared computers introduce additional risks because multiple people may use the same operating system, browser or application environment. " +
              "An authenticated session can remain available through browser cookies or application state even when the original user is no longer present. " +
              "Saved passwords, downloaded files, browser profiles and cached documents may also remain accessible to later users. " +
              "Closing a browser tab is not always equivalent to signing out or invalidating a server-side session. " +
              "Private-browsing modes can reduce the persistence of some local browser data after the private session ends, but they do not make an untrusted device safe or prevent monitoring by malware. " +
              "Sensitive access should therefore be limited on devices that cannot be adequately trusted."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee uses a reception-area computer to access a confidential cloud document. " +
              "After finishing, they close the browser window but leave the application signed in. " +
              "Another person later opens the browser and may be able to access the active session or recently downloaded data. " +
              "Even if the application requires reauthentication, local copies of files could still remain. " +
              "The risk depends on account permissions, session expiration, browser configuration and the security of the shared device."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Avoid accessing highly sensitive services on public or untrusted computers whenever possible. " +
              "When a shared device must be used, follow the organization's approved device and account-use policy. " +
              "Sign out explicitly from applications, avoid saving credentials and remove local copies of sensitive files according to policy. " +
              "Use separate operating-system accounts or managed browser profiles where available. " +
              "If a session may have been left open, review and revoke it remotely through the legitimate service when supported. " +
              "For organizational administrators, consider automatic session timeouts, restricted download capabilities and endpoint-management controls on shared workstations."
          }
        ],

        signals: [
          "Sensitive applications remain signed in after a user leaves",
          "Browsers offer to save credentials on shared computers",
          "Confidential downloads remain accessible locally",
          "Multiple users share one browser or operating-system account"
        ],

        caseTitle:
          "Case Study: A Shared Reception Computer",

        case:
          "An employee accesses a confidential document through a shared reception computer. After leaving the workstation, they realize that they closed only the document tab and may have left the cloud application authenticated.",

        question:
          "Which response best reduces the remaining risk?",

        options: [
          "Assume closing the tab automatically ended the session",
          "Ask the next person using the computer not to open the application",
          "Return or use approved remote controls to sign out or revoke the session, and follow the shared-device security procedure"
        ],

        answer: 2,

        explanation:
          "Closing a tab does not necessarily terminate authentication. Explicit sign-out or session revocation reduces the chance that subsequent users can access the account."
      }
    ]
  },

  // ==========================================
  // MODULE 09 — RANSOMWARE & THREAT DETECTION
  // ==========================================

  {
    id: "ransomware",
    level: "intermediate",
    category: "THREAT DETECTION",
    title: "Ransomware & Threat Detection",
    subtitle: "Recognize intrusion stages, warning signs and recovery risks",
    tint: "violet",
    duration: "45 min",

    outcomes: [
      "Describe common ransomware attack stages and distinguish containment from recovery.",
      "Evaluate software supply-chain risks and verify trusted update channels.",
      "Correlate early security indicators and escalate suspected compromise appropriately."
    ],

    lessons: [
      {
        title: "Ransomware lifecycle and containment",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Describe common ransomware intrusion stages and select containment actions that limit damage while preserving evidence.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Ransomware is malicious activity in which attackers disrupt access to systems or data and demand payment, often through encryption, data theft or threats of disclosure. " +
              "Modern ransomware incidents may involve several stages: initial access, persistence, privilege escalation, lateral movement, discovery of valuable systems, data exfiltration and encryption. " +
              "Not every attack follows the same sequence or includes every stage. " +
              "Containment seeks to limit ongoing damage and prevent further spread, while eradication removes the cause of compromise and recovery restores trusted operations. " +
              "These activities should be coordinated because uncontrolled actions may interrupt evidence collection or damage recovery opportunities. " +
              "Backups can support restoration but do not automatically resolve stolen-data exposure or eliminate the original intrusion path."
          },
          {
            heading: "Threat Analysis",
            body:
              "An organization detects a ransom note on an employee workstation, followed by reports that shared documents are becoming inaccessible. " +
              "The workstation may be one affected endpoint rather than the full extent of the incident. " +
              "The attackers could have obtained credentials, accessed file shares or compromised additional systems before encryption became visible. " +
              "Continuing to use the workstation may worsen exposure, while randomly deleting files, reinstalling software or powering off critical systems may interfere with authorized investigation and evidence preservation. " +
              "The response team must assess whether isolation, credential restrictions or other containment measures are appropriate for the environment."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Report suspected ransomware immediately through the organization's incident-response channel. " +
              "Follow authorized instructions for isolating affected devices or network segments; do not improvise destructive cleanup. " +
              "Record relevant observations, such as timestamps, ransom messages and affected resources, without unnecessarily altering the device. " +
              "Security responders should assess the scope of compromise, protect unaffected systems, preserve relevant evidence and evaluate exposed credentials. " +
              "Recovery should rely on trusted restoration procedures, validated backups and confirmation that the original compromise path has been addressed. " +
              "Payment demands, legal obligations and external notifications require appropriate organizational and specialist decisions rather than individual user action."
          }
        ],

        signals: [
          "Unexpected encryption or widespread file inaccessibility",
          "Ransom messages or unusual changes to file extensions",
          "Suspicious privileged activity or access to shared resources",
          "Data-transfer or backup-deletion anomalies before encryption"
        ],

        caseTitle:
          "Case Study: Encryption Spreading Through Shared Files",

        case:
          "An employee sees a ransom note while several shared documents become unreadable. The employee considers deleting suspicious files and reinstalling the operating system before contacting IT.",

        question:
          "What is the best immediate response?",

        options: [
          "Report the incident immediately and follow authorized containment instructions without destroying evidence",
          "Reinstall the device before notifying the security team",
          "Continue using the workstation to determine how many files are affected"
        ],

        answer: 0,

        explanation:
          "Rapid escalation allows trained responders to assess and contain the incident. Uncontrolled remediation may destroy evidence, delay coordinated containment or complicate recovery."
      },

      {
        title: "Software supply-chain awareness",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Explain software supply-chain attack surfaces and distinguish trusted update validation from superficial signs of legitimacy.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A software supply chain includes the people, processes, services and components involved in developing, building, distributing and maintaining software. " +
              "Security weaknesses can arise from compromised developer accounts, malicious third-party dependencies, altered build systems, untrusted distribution channels or compromised update infrastructure. " +
              "A supply-chain attack may affect many downstream users because they trust the software or its supplier. " +
              "Digital signatures, integrity checks, controlled build pipelines and software-component inventories can improve assurance, but each control addresses different risks. " +
              "For example, a valid signature can establish that an artifact was signed with a particular key; it does not automatically prove that the software contains no malicious code. " +
              "Software provenance and the security of the delivery process therefore matter in addition to the appearance of an installer."
          },
          {
            heading: "Threat Analysis",
            body:
              "An administrator receives a message announcing an urgent security update for a commonly used application. " +
              "The download is hosted on an unfamiliar website that imitates the vendor's branding. " +
              "Installing the package could introduce malicious software or an unauthorized version of the application. " +
              "However, even software acquired through a legitimate update channel may carry risk if the supplier or build environment has been compromised. " +
              "This creates two related investigation questions: whether the package came from the authorized distribution channel and whether available evidence supports confidence in its integrity and provenance."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Obtain software and security updates through approved management tools or independently verified vendor channels. " +
              "Follow organizational processes for package approval, publisher validation, integrity verification and vulnerability management. " +
              "Do not install emergency updates from unsolicited messages without confirming the advisory and source. " +
              "For software teams, maintain dependency inventories, restrict build and publishing privileges, review third-party components and monitor unusual release activity. " +
              "Use available signing and provenance controls while recognizing their limitations. " +
              "Report unexpected publisher changes, suspicious packages or unexplained software behavior through the security process."
          }
        ],

        signals: [
          "An update is distributed through an unfamiliar website",
          "A package publisher or signature differs unexpectedly",
          "A dependency or build artifact changes without an approved reason",
          "Software installation requires bypassing organizational controls"
        ],

        caseTitle:
          "Case Study: An Emergency Update from an Unknown Website",

        case:
          "A system administrator receives an urgent email containing a download link for a security update. The link points to a domain different from the software vendor's established distribution service. No matching advisory appears in the official vendor channel.",

        question:
          "Which approach provides the most defensible response?",

        options: [
          "Install the package immediately because urgent updates should never be delayed",
          "Verify the advisory and obtain the update through an approved vendor or software-management channel",
          "Trust the package because its installer has a professional design"
        ],

        answer: 1,

        explanation:
          "Update legitimacy depends on verified provenance and authorized distribution. An unexpected download link or polished installer is insufficient evidence that the package is trustworthy."
      },

      {
        title: "Recognizing early incident indicators",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Distinguish security indicators from confirmed compromise and select appropriate evidence-based escalation actions.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A security indicator is an observable event or artifact that may be associated with malicious activity. " +
              "Examples include unexpected authentication attempts, unfamiliar account sessions, unusual process execution, unexplained privilege changes or abnormal file-access patterns. " +
              "Indicators of compromise can support investigations, but a single observation does not always establish that an attack has occurred. " +
              "Legitimate administrative activity, software changes or user mistakes may produce similar signals. " +
              "Security analysis therefore considers the context, reliability, timing and correlation of multiple observations. " +
              "Early reporting enables authorized responders to examine evidence before additional activity occurs. " +
              "A useful investigation separates observed facts, possible explanations and confirmed findings."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee receives repeated sign-in alerts for unfamiliar locations. " +
              "Later, the employee notices a new recovery email address associated with their account. " +
              "A single location alert might reflect travel, network routing or another non-malicious explanation. " +
              "However, the combination of repeated unfamiliar login activity and an unexpected recovery-setting change creates stronger concern about unauthorized account access. " +
              "The employee should not assume that the situation is harmless simply because the account still works. " +
              "The security team can use timestamps, authentication records and account-change history to assess the event."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Report suspicious observations promptly using approved channels and provide accurate details such as times, affected accounts and visible notifications. " +
              "Avoid unsupported conclusions and do not erase logs or independently manipulate potentially compromised devices. " +
              "Use official account settings to review activity and follow the organization's instructions for credential or session containment. " +
              "Security analysts should correlate authentication activity, account modifications, endpoint events and other relevant telemetry according to established procedures. " +
              "Prioritize indicators based on their reliability, potential impact and relationship to other events. " +
              "Document the evidence supporting investigation decisions and escalate confirmed or high-risk findings through the incident-response process."
          }
        ],

        signals: [
          "Repeated unfamiliar sign-ins combined with account changes",
          "Unexpected privileged operations or authentication-factor enrollment",
          "Unexplained software or file activity on managed endpoints",
          "Multiple related alerts occurring within a short period"
        ],

        caseTitle:
          "Case Study: Unusual Login Alerts and Account Changes",

        case:
          "A researcher receives several unfamiliar sign-in notifications. An hour later, the researcher notices that the account's recovery email has changed without authorization. The account remains accessible.",

        question:
          "What is the most appropriate interpretation and response?",

        options: [
          "Assume the events are harmless because the user can still sign in",
          "Delete the notifications to prevent confusion",
          "Treat the correlated events as possible compromise, report them promptly and follow official account-security procedures"
        ],

        answer: 2,

        explanation:
          "Multiple related indicators, especially an unauthorized recovery-setting change, create a credible reason to investigate possible compromise. Escalation is appropriate without claiming certainty before investigation."
      }
    ]
  },

  // ==========================================
  // END OF INTERMEDIATE — PART 1
  // NEXT: MODULE 10 — NETWORK DEFENSE PRACTICES
  // ==========================================

  // ==========================================
  // MODULE 10 — NETWORK DEFENSE PRACTICES
  // ==========================================

  {
    id: "network-defense",
    level: "intermediate",
    category: "NETWORK SECURITY",
    title: "Network Defense Practices",
    subtitle: "Understand network trust, router security and VPN limitations",
    tint: "blue",
    duration: "45 min",

    outcomes: [
      "Explain DNS resolution and recognize suspicious destination redirection.",
      "Assess home-router security and apply practical configuration controls.",
      "Distinguish VPN protection from website authenticity and endpoint security."
    ],

    lessons: [
      {
        title: "DNS and destination trust",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Explain how DNS supports access to online services, recognize DNS manipulation risks and select appropriate verification measures.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "The Domain Name System (DNS) translates domain names into information that applications use to locate network services, including IP addresses. " +
              "When a user visits a website, the device commonly queries a DNS resolver to obtain the information required for connecting to the destination. " +
              "DNS responses help determine where network traffic is sent, but they do not independently establish that the destination is trustworthy. " +
              "Attackers may attempt to manipulate DNS resolution through compromised router settings, unauthorized resolver configuration or other network attacks. " +
              "Such manipulation may redirect users toward attacker-controlled infrastructure or interfere with access to legitimate services. " +
              "DNSSEC can provide cryptographic validation of authenticated DNS data when correctly deployed and validated, but it does not prove that a website is harmless. " +
              "HTTPS certificate validation provides a separate layer of protection for connections to websites."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee notices that several familiar websites suddenly redirect to unexpected login pages while using the home network. " +
              "The behavior begins after someone changes the household router configuration. " +
              "One possible explanation is that an unauthorized DNS resolver was configured, causing some domain lookups to return attacker-selected destinations. " +
              "Other explanations, such as malicious browser extensions or application-level redirects, must also be considered. " +
              "A DNS-related attack becomes especially concerning if users are asked to bypass certificate warnings or enter credentials into unfamiliar pages. " +
              "The observed redirection is an indicator requiring investigation, not definitive proof of DNS compromise."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Avoid entering credentials when familiar websites unexpectedly redirect or display certificate warnings. " +
              "Check the destination hostname and verify the service through a trusted channel or device. " +
              "For authorized troubleshooting, review the configured DNS resolver on the device and router, compare settings with trusted network documentation and examine recent changes. " +
              "Protect router administration from unauthorized modification and keep networking equipment updated. " +
              "Use approved DNS security controls where available, including authenticated resolution mechanisms when appropriate. " +
              "If manipulation is suspected, report the issue and follow the organization's network incident-response procedures rather than making uncontrolled changes to managed infrastructure."
          }
        ],

        signals: [
          "Familiar domains unexpectedly redirect to unfamiliar services",
          "DNS resolver settings change without authorization",
          "Multiple devices experience unusual destinations on the same network",
          "Certificate warnings appear when visiting previously trusted sites"
        ],

        caseTitle:
          "Case Study: Unexpected Redirects on a Home Network",

        case:
          "A remote employee notices that the organization's login page opens a different-looking website when using the home Wi-Fi network. The browser also displays a certificate warning. Other household devices have experienced similar redirects.",

        question:
          "What is the most appropriate response?",

        options: [
          "Ignore the warning because DNS always guarantees the destination",
          "Enter credentials first and investigate only if the login fails",
          "Stop the sign-in attempt, report the behavior and investigate the network and DNS configuration through trusted procedures"
        ],

        answer: 2,

        explanation:
          "Unexpected redirects and certificate warnings may indicate a destination-trust problem. DNS alone does not authenticate websites, and entering credentials before investigation could expose the account."
      },

      {
        title: "Home router hardening",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Evaluate common home-router configuration weaknesses and prioritize controls that reduce unauthorized access.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A home router connects local devices to external networks and often performs routing, firewall and wireless access-point functions. " +
              "Because it controls important parts of household connectivity, a compromised router may expose connected devices to traffic manipulation, unauthorized administration or malicious configuration changes. " +
              "Common weaknesses include default administrative credentials, unsupported firmware, unnecessary remote-management services and weak wireless security settings. " +
              "The password used to administer the router is separate from the password used by devices to connect to Wi-Fi. " +
              "Strong Wi-Fi encryption protects wireless access, but it does not automatically secure the router's administrative interface. " +
              "Router security therefore requires both protected management access and appropriate network configuration."
          },
          {
            heading: "Threat Analysis",
            body:
              "A remote worker uses a router supplied several years ago. " +
              "The router still has its default administrator password, and its web-based management interface is accessible through a remote-management feature. " +
              "Although the Wi-Fi network uses a strong password, an attacker who reaches the management interface may attempt to authenticate using known default credentials. " +
              "If successful, the attacker could potentially modify DNS settings, alter wireless configuration or change access controls. " +
              "The strong Wi-Fi password does not address unauthorized router administration. " +
              "The overall risk also depends on router firmware, exposed services and the network environment."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Replace default router-administration credentials with a strong, unique password and enable additional administrative authentication if supported. " +
              "Keep firmware updated through the manufacturer's trusted update mechanism and replace equipment that no longer receives security support when feasible. " +
              "Disable remote administration unless explicitly required and securely configured. " +
              "Use WPA3 where supported, or WPA2-AES on compatible equipment, with a strong wireless password. " +
              "Avoid outdated wireless security modes and unnecessary services such as unrestricted internet-facing management. " +
              "Review connected devices, use a separate guest or IoT network where appropriate and document important configuration changes. " +
              "Follow the manufacturer's guidance and organizational remote-work policy."
          }
        ],

        signals: [
          "The router still uses a default administration password",
          "Firmware no longer receives supported security updates",
          "Remote management is enabled without a documented need",
          "Unknown devices or unauthorized configuration changes appear"
        ],

        caseTitle:
          "Case Study: A Router with Default Credentials",

        case:
          "An employee works remotely using home Wi-Fi protected by a strong password. During a configuration review, they discover that the router's administrator account still uses the manufacturer's default password and remote management is enabled.",

        question:
          "Which security improvement should be prioritized?",

        options: [
          "Change the router's administrator password, review remote-management exposure and apply supported firmware updates",
          "Keep the default administrator password because the Wi-Fi password is strong",
          "Disable all device operating-system updates instead"
        ],

        answer: 0,

        explanation:
          "Wi-Fi access protection and router-administration protection address different risks. Default administrative credentials and unnecessary remote access can expose the router even when wireless authentication is strong."
      },

      {
        title: "VPN limitations and purpose",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Explain what a VPN protects, identify its trust boundaries and recognize security risks that remain when a VPN is connected.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A Virtual Private Network (VPN) establishes an encrypted network tunnel between a device and a VPN endpoint, according to the VPN's configuration. " +
              "Organizations often use VPNs to provide authenticated remote access to internal services or to protect traffic traversing untrusted networks. " +
              "A VPN can reduce the visibility of protected traffic to observers on the local network, but the VPN operator and other systems along the communication path may still process relevant information. " +
              "The protection depends on whether traffic uses a full tunnel, split tunnel or another routing configuration. " +
              "A VPN does not authenticate the business identity of every website, prevent credential phishing, guarantee endpoint integrity or eliminate application vulnerabilities. " +
              "It is one security control within a broader defensive strategy rather than a universal indicator that online activity is safe."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee connects to the corporate VPN from a hotel network. " +
              "While connected, they receive a message claiming that the employee benefits portal requires immediate verification. " +
              "The supplied link opens a convincing login page hosted on an unfamiliar domain. " +
              "The VPN may protect network traffic between the employee's device and the configured VPN endpoint, but it does not establish that the destination website belongs to the employer. " +
              "If the employee enters credentials into the fraudulent page, the VPN cannot prevent the deliberate disclosure of those credentials to the destination. " +
              "The attack exploits application-level trust and user decision-making rather than necessarily compromising the VPN tunnel."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Use an organization-approved VPN when required for remote access and ensure the client is obtained from a trusted source. " +
              "Understand which resources and traffic the VPN is intended to protect, including any split-tunneling rules. " +
              "Continue verifying website hostnames, unexpected login requests and sensitive instructions independently. " +
              "Keep the endpoint updated, use appropriate authentication and do not ignore browser certificate warnings. " +
              "Avoid assuming that VPN connectivity makes all downloaded files, messages or websites trustworthy. " +
              "Report suspicious destinations or unauthorized VPN prompts through the organization's approved security process."
          }
        ],

        signals: [
          "A website is trusted solely because a VPN is active",
          "An unexpected login page appears on an unfamiliar domain",
          "A VPN client comes from an unverified download source",
          "Users confuse encrypted transport with verified service identity"
        ],

        caseTitle:
          "Case Study: A Phishing Page While Connected to VPN",

        case:
          "A remote employee is connected to the corporate VPN. An unexpected email contains a link to a benefits portal that looks authentic but uses a domain not recognized as belonging to the employer.",

        question:
          "Which statement best describes the risk?",

        options: [
          "A VPN makes every website reached through it legitimate",
          "The employee should independently verify the portal because VPN encryption does not establish the site's business identity",
          "The presence of a VPN guarantees that credentials cannot be stolen"
        ],

        answer: 1,

        explanation:
          "A VPN protects traffic over configured network paths. It does not validate whether an unfamiliar login page represents the organization it claims to be."
      }
    ]
  },

  // ==========================================
  // MODULE 11 — DATA PROTECTION IN PRACTICE
  // ==========================================

  {
    id: "data-handling",
    level: "intermediate",
    category: "DATA PROTECTION",
    title: "Data Protection in Practice",
    subtitle: "Control sensitive-data access, sharing and incident exposure",
    tint: "teal",
    duration: "45 min",

    outcomes: [
      "Evaluate cloud and document-sharing permissions using least-privilege principles.",
      "Distinguish anonymization from pseudonymization and assess re-identification risks.",
      "Recognize personal-data incidents and apply appropriate reporting and containment procedures."
    ],

    lessons: [
      {
        title: "Secure sharing and permissions",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Assess document-sharing configurations and reduce unauthorized access through recipient verification and least-privilege controls.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Secure information sharing requires that data reaches intended recipients without granting unnecessary access to others. " +
              "Access-control systems may assign permissions such as viewing, commenting, editing, downloading or managing sharing settings. " +
              "The principle of least privilege means giving each user only the access required for their legitimate task. " +
              "Cloud platforms commonly provide different sharing scopes, including named recipients, organization members and anyone possessing a link. " +
              "These scopes are not equivalent: a link that grants access without recipient authentication can expose information beyond the intended audience. " +
              "Secure collaboration also requires attention to link expiration, external guests, inherited permissions and access that remains after a project ends."
          },
          {
            heading: "Threat Analysis",
            body:
              "A research team stores confidential draft results in a shared folder. " +
              "To simplify collaboration, an employee changes the folder's permissions to allow anyone with the link to view its contents. " +
              "The link is later included in a broader email distribution than originally intended. " +
              "People outside the research team may now access confidential information without being individually approved. " +
              "Even if nobody has yet reported misuse, the configuration creates unnecessary exposure. " +
              "The investigation should determine the sharing scope, data classification, access history when available and whether copies may have been downloaded."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Classify information before sharing and select an approved storage and collaboration platform. " +
              "Grant access to named, authorized recipients wherever appropriate and assign view-only permissions when editing is unnecessary. " +
              "Review external-sharing settings, inherited permissions, link expiration and available restrictions on downloading or redistribution. " +
              "Revoke access when a recipient no longer needs the information. " +
              "Before sending a link, verify both the intended recipient and the actual permission scope. " +
              "If confidential information has been exposed, restrict further access and report the event through the organization's security or privacy incident procedure."
          }
        ],

        signals: [
          "A confidential document is accessible through an unrestricted link",
          "Users retain access after their work ends",
          "Editing privileges are granted where viewing is sufficient",
          "External recipients are added without an authorization review"
        ],

        caseTitle:
          "Case Study: A Research Folder Shared Publicly",

        case:
          "A university research group discovers that a folder containing unpublished results is accessible to anyone with its link. The folder was intended for four named collaborators, but the link has been included in a larger mailing list.",

        question:
          "Which response best reduces exposure?",

        options: [
          "Keep the public link active because changing it may inconvenience the team",
          "Ask recipients not to share the link but leave its permissions unchanged",
          "Restrict access to authorized collaborators, review potential exposure and report the incident if required"
        ],

        answer: 2,

        explanation:
          "Limiting access to authorized recipients reduces the exposure created by an unrestricted link. Potential disclosure should be assessed using approved incident procedures."
      },

      {
        title: "Anonymization versus pseudonymization",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Differentiate anonymized and pseudonymized data and evaluate when indirect identifiers or additional datasets enable re-identification.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Anonymization and pseudonymization are different approaches to reducing privacy risks in datasets. " +
              "Pseudonymization replaces or separates direct identifiers, such as names or account numbers, using codes or other substitutes. " +
              "The data may still be attributable to individuals when additional information, such as a mapping table, is available. " +
              "Pseudonymized personal data generally remains identifiable personal information under legal frameworks such as the GDPR. " +
              "Anonymization aims to prevent identification of individuals using means reasonably likely to be employed, taking the context and available auxiliary information into account. " +
              "Removing names alone does not necessarily achieve anonymity because combinations of dates, locations, roles or other attributes may identify individuals. " +
              "Privacy protection should therefore consider direct and indirect identifiers, linkage risks and the intended data-use environment."
          },
          {
            heading: "Threat Analysis",
            body:
              "A university research dataset replaces student names with random participant codes. " +
              "A separate spreadsheet maps those codes to real identities. " +
              "The main dataset also includes age, department, enrollment year and detailed attendance records. " +
              "The researcher describes the dataset as anonymous because names are absent. " +
              "However, access to the mapping table would directly restore identities, and combinations of indirect attributes might make some participants recognizable even without that table. " +
              "The dataset is therefore better understood as pseudonymized unless a documented assessment establishes that the applicable anonymity requirements are met."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Identify the purpose of releasing or analyzing a dataset and determine whether identifiable information is necessary. " +
              "When pseudonymization is appropriate, keep re-identification keys separate, restrict access and protect both the dataset and mapping information. " +
              "Evaluate indirect identifiers and the possibility of linking records with other available datasets. " +
              "For stronger de-identification, consider suitable aggregation, suppression, generalization or other privacy-preserving techniques with documented residual-risk assessment. " +
              "Do not label a dataset anonymous merely because names have been deleted. " +
              "Follow applicable privacy law, institutional ethics requirements and organizational data-handling procedures before publishing or exchanging research data."
          }
        ],

        signals: [
          "Names are removed but a re-identification key remains available",
          "Rare combinations of attributes can identify a participant",
          "A dataset is called anonymous without a risk assessment",
          "Indirect identifiers or auxiliary records remain accessible"
        ],

        caseTitle:
          "Case Study: A Research Dataset with Participant Codes",

        case:
          "A research team replaces each participant's name with a unique code. The team retains a separate file linking codes to identities, and the research dataset contains detailed demographic and attendance information.",

        question:
          "Which classification is most defensible?",

        options: [
          "The dataset is pseudonymized, and both the data and re-identification information require appropriate protection",
          "The dataset is automatically anonymous because names were removed",
          "The mapping file is harmless because participant codes are not readable names"
        ],

        answer: 0,

        explanation:
          "Pseudonymization reduces direct identification but does not necessarily eliminate identifiability. A mapping file and indirect identifiers can still link records to individuals."
      },

      {
        title: "Personal-data incident reporting",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Recognize personal-data security incidents, distinguish internal escalation from legal notification and select appropriate initial response actions.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A personal-data incident may involve unauthorized disclosure, access, alteration, loss or destruction of information relating to identifiable individuals. " +
              "Examples include sending a confidential file to the wrong recipient, losing an unencrypted device or exposing records through misconfigured cloud permissions. " +
              "Not every security event creates the same risk to individuals, and not every incident triggers identical external notification obligations. " +
              "The required assessment depends on the type of data, affected individuals, exposure circumstances and applicable legal and organizational rules. " +
              "Internal reporting and initial containment should happen promptly so the responsible privacy and security teams can assess the situation. " +
              "Legal notification deadlines vary by jurisdiction; specific regulatory reporting decisions should not be made by an individual employee without the designated privacy or legal function."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee accidentally sends a spreadsheet containing customer contact details and account information to an unintended external recipient. " +
              "The recipient replies that they have deleted the message. " +
              "Although this statement may be relevant to the assessment, it does not automatically establish that no unauthorized access or copying occurred. " +
              "The incident may involve a confidentiality breach, and the organization needs to examine the data sensitivity, recipient, transfer method and available evidence. " +
              "Delaying disclosure because the mistake was accidental could prevent timely containment and risk assessment."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Report suspected personal-data exposure immediately through the designated privacy or security channel. " +
              "Provide factual information about the affected data, recipients, approximate timing and actions already taken. " +
              "Do not conceal the incident or independently contact affected individuals unless authorized by the response procedure. " +
              "Follow approved containment measures, which may include revoking sharing links, restricting access or initiating a managed recall when available. " +
              "Preserve relevant records and cooperate with the responsible investigation team. " +
              "Privacy and legal specialists should determine whether notification to regulators or affected individuals is required under the applicable rules."
          }
        ],

        signals: [
          "Personal records are sent to unauthorized recipients",
          "A device containing sensitive information is lost or stolen",
          "Cloud permissions unintentionally expose personal data",
          "Employees delay reporting because an incident was accidental"
        ],

        caseTitle:
          "Case Study: Confidential Data Sent to the Wrong Recipient",

        case:
          "An employee accidentally emails a customer spreadsheet to an external address. The recipient says they deleted the attachment, but the file contained identifiable customer records. No internal incident report has been created.",

        question:
          "What should the employee do next?",

        options: [
          "Treat the recipient's statement as proof that no incident occurred",
          "Report the disclosure through the approved privacy process and provide the relevant facts for assessment",
          "Wait for a customer complaint before notifying anyone internally"
        ],

        answer: 1,

        explanation:
          "Accidental disclosure may still be a personal-data incident. The designated team must assess exposure, containment and any legal notification obligations using the available evidence."
      }
    ]
  },

  // ==========================================
  // MODULE 12 — CLOUD ACCESS & COLLABORATION
  // ==========================================

  {
    id: "cloud-fundamentals",
    level: "intermediate",
    category: "CLOUD SECURITY",
    title: "Cloud Access & Collaboration",
    subtitle: "Understand cloud responsibilities, permissions and application consent",
    tint: "violet",
    duration: "45 min",

    outcomes: [
      "Apply the shared-responsibility model to cloud identities, data and configurations.",
      "Identify cloud-sharing misconfigurations and choose appropriate access restrictions.",
      "Recognize OAuth consent phishing and evaluate third-party application permissions."
    ],

    lessons: [
      {
        title: "Shared responsibility",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Distinguish cloud-provider and customer security responsibilities across service models and identify customer-controlled risks.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Cloud security commonly follows a shared-responsibility model in which security duties are distributed between the cloud provider and the customer. " +
              "The exact boundary depends on the service model, product architecture and contractual arrangements. " +
              "In Infrastructure as a Service (IaaS), customers generally manage more of the operating systems, applications and configuration than in Platform as a Service (PaaS) or Software as a Service (SaaS). " +
              "Cloud providers are typically responsible for securing infrastructure they operate, while customers remain responsible for many aspects of their identities, data, access decisions and configurations. " +
              "A provider's secure infrastructure does not prevent a customer from granting excessive permissions, exposing storage or mismanaging credentials. " +
              "Understanding the division of responsibilities is necessary for selecting controls and assigning accountability."
          },
          {
            heading: "Threat Analysis",
            body:
              "An organization adopts a cloud collaboration platform and assumes that the provider will automatically decide which employees should access confidential financial documents. " +
              "As a result, access groups are never reviewed, and former project members retain broad permissions. " +
              "The provider may correctly operate its infrastructure and authentication services while the customer's authorization configuration remains unsuitable. " +
              "The risk arises from an unmanaged customer responsibility, not necessarily a failure of the cloud provider. " +
              "The specific controls available depend on the product and purchased service capabilities."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Review the service provider's documented shared-responsibility model for each cloud product in use. " +
              "Identify which organization or team owns identity administration, access permissions, data classification, configuration, monitoring and recovery. " +
              "Apply least-privilege access, appropriate authentication and periodic permission reviews to customer-controlled resources. " +
              "Use available provider security features, but configure and monitor them according to risk. " +
              "Document responsibilities for configuration changes, incident response and business continuity. " +
              "Do not assume that provider compliance certifications automatically establish the security of an individual customer's configuration."
          }
        ],

        signals: [
          "The organization cannot identify who manages cloud permissions",
          "Former users retain access to confidential cloud resources",
          "Security settings are left at defaults without risk review",
          "Provider security claims are treated as substitutes for customer controls"
        ],

        caseTitle:
          "Case Study: Who Controls Access to Cloud Documents?",

        case:
          "A company uses a SaaS collaboration service. Confidential documents are stored securely by the provider, but employees in unrelated departments can access them because the company's administrators assigned overly broad group permissions.",

        question:
          "Who should address the access-control misconfiguration?",

        options: [
          "Only the cloud provider, because every security decision belongs to the provider",
          "Nobody, because cloud storage automatically prevents inappropriate access",
          "The customer organization, through its responsible administrators and the service's available permission controls"
        ],

        answer: 2,

        explanation:
          "In this scenario, the customer controls user authorization. Secure provider infrastructure does not replace the customer's responsibility to configure access permissions correctly."
      },

      {
        title: "Cloud sharing misconfigurations",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Identify cloud-sharing configuration errors and apply least privilege, access reviews and appropriate incident escalation.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Cloud platforms simplify sharing across teams and organizations, but flexible permissions can also create unintended exposure. " +
              "A sharing misconfiguration occurs when a resource receives access settings that do not match its intended sensitivity or authorized audience. " +
              "Examples include publicly accessible storage, anonymous document links, broad access groups and permissions inherited from higher-level folders or projects. " +
              "Some cloud services offer granular controls for viewing, editing, external sharing and link expiration. " +
              "Effective configuration requires understanding both the permissions applied directly to a resource and any permissions inherited from its surrounding environment. " +
              "Least privilege and regular access reviews reduce exposure, but organizations also need visibility into who has accessed data and whether confidential information has been copied."
          },
          {
            heading: "Threat Analysis",
            body:
              "A project manager stores internal contract documents in a cloud workspace intended for a restricted team. " +
              "During an external collaboration, a parent folder is changed to allow access to anyone with a link. " +
              "Several contract files inherit the broader permission, although no one deliberately changed those files individually. " +
              "The exposure may remain unnoticed because team members continue to access the documents normally. " +
              "The incident highlights the importance of inherited permissions and the difference between a resource functioning correctly and being securely configured. " +
              "Investigation should determine the effective access scope and potential exposure before deciding which corrective steps are required."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Review both direct and inherited sharing permissions for sensitive resources. " +
              "Restrict access to specific authorized users or groups, and avoid anonymous links when identity-based access is required. " +
              "Use expiration dates and external-sharing restrictions where supported and appropriate. " +
              "Conduct periodic access reviews, especially after staff departures, supplier changes or project completion. " +
              "Monitor provider security alerts and available access logs for unusual sharing changes. " +
              "When unintended exposure is discovered, restrict further access promptly and follow the organization's incident procedure to evaluate whether information was disclosed."
          }
        ],

        signals: [
          "Sensitive files inherit unrestricted permissions from a parent folder",
          "Anonymous sharing links remain active after collaboration ends",
          "External guests retain unnecessary access",
          "Sharing settings change without documented authorization"
        ],

        caseTitle:
          "Case Study: Public Access Through an Inherited Permission",

        case:
          "A project team discovers that several confidential cloud documents became accessible through anonymous links after a parent folder's sharing settings were changed. Access logs are available, but the team has not reviewed them.",

        question:
          "Which response best addresses the situation?",

        options: [
          "Restrict the effective permissions, review available access evidence and escalate possible exposure through the approved process",
          "Rename the documents while leaving the same permissions active",
          "Ignore the issue because the documents were not intentionally published"
        ],

        answer: 0,

        explanation:
          "Inherited permissions can expose files without a direct change to each document. Correcting access, reviewing available evidence and following incident procedures addresses both configuration and potential disclosure."
      },

      {
        title: "OAuth consent phishing",
        duration: "15 min",
        level: "INTERMEDIATE",

        objective:
          "Explain how OAuth consent can grant application access and recognize malicious permission requests that do not require password disclosure.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "OAuth 2.0 is an authorization framework that allows applications to obtain limited access to resources through an authorization server. " +
              "For example, a user may authorize a calendar application to access selected information from an online account without providing that application with the account password. " +
              "The requested access is described using permissions or scopes, and the resulting authorization may allow the application to act within those permissions. " +
              "OAuth consent phishing occurs when an attacker persuades a user to authorize a malicious application or excessive permissions. " +
              "The consent screen may be displayed by a legitimate identity provider, but that does not establish that the requesting third-party application is trustworthy. " +
              "Depending on the provider and authorization grant, the application may retain access until permission is revoked or its tokens expire."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee receives an invitation to use a productivity application that claims to organize meetings. " +
              "The authorization screen requests permission to read email messages, access cloud documents and maintain access when the employee is not actively using the app. " +
              "The login and consent process occurs through the organization's genuine identity provider. " +
              "This may make the interaction look safe, but the critical decision is whether the external application's identity and requested permissions are appropriate. " +
              "Approving the request could grant the application access to sensitive resources without revealing the employee's password. " +
              "The exact impact depends on the scopes granted and the provider's authorization model."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Review the application publisher, business purpose and requested scopes before granting consent. " +
              "Use organization-approved applications and consult IT or security staff when an unfamiliar application requests sensitive access. " +
              "Deny requests for permissions that exceed the application's legitimate purpose. " +
              "Periodically review authorized third-party applications and revoke access that is unnecessary or suspicious. " +
              "Where supported, administrators should restrict user consent for high-risk scopes, implement approved-app workflows and monitor unusual application grants. " +
              "If a malicious application has already been authorized, report the incident and follow approved procedures to revoke consent, invalidate relevant tokens and investigate any data access."
          }
        ],

        signals: [
          "An unfamiliar application requests broad email or file access",
          "Requested OAuth scopes exceed the advertised functionality",
          "A consent prompt appears after an unexpected message or invitation",
          "Users assume a genuine identity-provider screen guarantees app safety"
        ],

        caseTitle:
          "Case Study: A Calendar App Requesting Email Access",

        case:
          "An employee clicks an invitation to a new calendar-planning tool. The organization's genuine identity provider displays a consent screen requesting permission to read all email messages and cloud files, even though the tool claims only to arrange meeting times.",

        question:
          "What is the most appropriate decision?",

        options: [
          "Approve because the consent page uses the organization's real identity provider",
          "Deny the unexpected broad permissions and verify the application's legitimacy through approved channels",
          "Approve every scope and change the password afterward, assuming that removes app access"
        ],

        answer: 1,

        explanation:
          "A legitimate identity-provider interface can present authorization requests for untrusted applications. OAuth permissions may grant access independently of the user's password, so scope review and application verification are essential."
      }
    ]
  },

  // ==========================================
  // END OF LEVEL 2 — INTERMEDIATE
  // NEXT: LEVEL 3 — ADVANCED
  // ==========================================

  // ==========================================
  // LEVEL 3 — ADVANCED
  // MODULE 13 — CLOUD SECURITY & RECOVERY
  // ==========================================

  {
    id: "cloud-response",
    level: "advanced",
    category: "CLOUD OPERATIONS",
    title: "Cloud Security & Recovery",
    subtitle: "Evaluate cloud identity, audit evidence and recovery decisions",
    tint: "blue",
    duration: "45 min",

    outcomes: [
      "Evaluate cloud roles, excessive privileges and temporary administrative access.",
      "Use cloud audit evidence to support investigation and controlled service recovery.",
      "Coordinate account recovery after compromise, including session and credential containment."
    ],

    lessons: [
      {
        title: "Cloud account roles",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate role-based cloud access, identify excessive privileges and design appropriate temporary administrative access controls.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Cloud platforms use identity and access management (IAM) systems to determine which identities can perform actions on resources. " +
              "Permissions may be granted directly or through roles, groups, policies and inherited assignments. " +
              "Role-based access control simplifies administration by associating permissions with defined responsibilities, while other policy models may consider resource attributes or contextual conditions. " +
              "The principle of least privilege requires granting only the permissions necessary for an authorized task. " +
              "Permanent administrative access expands the consequences of compromised credentials, malicious activity and accidental configuration changes. " +
              "Where supported, just-in-time privileged access, time-limited assignments and approval workflows can reduce standing privilege. " +
              "Effective governance also requires reviewing service identities, inherited access and permissions that combine to create unintended capabilities."
          },
          {
            heading: "Threat Analysis",
            body:
              "A cloud administrator grants a temporary contractor full administrator privileges to investigate a storage configuration problem. " +
              "The assignment has no expiration date and remains active after the contractor finishes the work. " +
              "The excessive role may permit changes to unrelated resources, identity policies or security configurations. " +
              "If the contractor's account is compromised, the attacker could inherit the same broad authorization. " +
              "The original support request may have been legitimate, but the duration and scope of the granted privileges exceed the documented business need. " +
              "The risk assessment should examine the effective permissions, assignment history, resource scope and available monitoring controls."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Identify the exact operations required before assigning a privileged cloud role. " +
              "Use a narrowly scoped role and restrict access to the relevant resources wherever possible. " +
              "Prefer time-limited or just-in-time elevation, with approval and strong authentication appropriate to the risk. " +
              "Review inherited permissions and avoid granting broad administrator roles for routine work. " +
              "Monitor privileged actions through supported audit logging and periodically review dormant or excessive assignments. " +
              "Remove temporary access when the task ends and investigate unexpected privilege changes using the organization's security procedure."
          }
        ],

        signals: [
          "Temporary users receive permanent administrative privileges",
          "Roles permit changes beyond the assigned business task",
          "Privileged assignments lack expiration or periodic review",
          "Unexpected privilege escalation appears in cloud audit records"
        ],

        caseTitle:
          "Case Study: A Contractor with Permanent Administrator Access",

        case:
          "A contractor needs to inspect logs for one cloud storage service during a two-day maintenance window. An administrator proposes assigning permanent organization-wide administrator privileges because it is easier than creating a limited role.",

        question:
          "Which access design best balances operational need and security?",

        options: [
          "Assign permanent administrator access and trust the contractor not to misuse it",
          "Give access to all storage services without an expiration date",
          "Grant the minimum required permissions for the specific resources and limit their duration"
        ],

        answer: 2,

        explanation:
          "Least privilege and time-limited elevation reduce the impact of account compromise and prevent unnecessary standing access. The authorization should match the actual maintenance task."
      },

      {
        title: "Cloud recovery and audit logs",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Explain the investigative value of cloud audit logs and select recovery actions that preserve relevant evidence while controlling unauthorized changes.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Cloud audit logs record selected activities involving identities, resources and administrative operations. " +
              "Depending on the platform and configuration, records may include authentication events, role assignments, API operations, storage-access activity and configuration changes. " +
              "These logs help investigators reconstruct timelines, identify affected resources and distinguish authorized changes from suspicious behavior. " +
              "Log completeness depends on enabled services, available event categories, retention settings and provider limitations. " +
              "Because attackers may attempt to disable monitoring or delete records, important logs should be protected against unauthorized modification and retained according to organizational requirements. " +
              "Recovery is not simply restoring a configuration: responders must establish a trustworthy state, address the compromise path and validate restored services."
          },
          {
            heading: "Threat Analysis",
            body:
              "A cloud administrator discovers that a confidential storage resource was changed from restricted access to a publicly accessible configuration. " +
              "The administrator cannot immediately identify who changed the setting or how long the resource was exposed. " +
              "Reversing the permission may limit additional exposure, but it does not establish whether data was accessed or copied before containment. " +
              "Relevant audit records may reveal the identity used for the change, the operation timestamp and subsequent resource-access events, where those event types were recorded. " +
              "Deleting or overwriting evidence before investigation could compromise the organization's ability to assess the incident. " +
              "The response must balance rapid containment, evidence preservation and continuity of essential services."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Escalate unauthorized cloud configuration changes through the approved incident process. " +
              "Use authorized containment actions to restrict ongoing exposure while preserving relevant configuration history and audit evidence. " +
              "Protect and export appropriate logs according to documented procedures, recording event times and data sources. " +
              "Investigate affected identities, permissions, API activity and available data-access records. " +
              "Identify the cause of the unauthorized change before restoring normal operations. " +
              "Validate the recovered configuration, review access controls and monitor for recurring suspicious activity. " +
              "Maintain protected log retention and tested recovery procedures before incidents occur."
          }
        ],

        signals: [
          "Sensitive resources unexpectedly become publicly accessible",
          "Cloud roles or storage policies change without authorization",
          "Logging is disabled or retention settings change unexpectedly",
          "Unusual API operations appear near the time of an incident"
        ],

        caseTitle:
          "Case Study: Unexpected Public Cloud Storage",

        case:
          "A security analyst discovers that a confidential cloud storage resource became publicly accessible overnight. The organization has audit logs showing configuration operations, and the resource may contain personal information.",

        question:
          "Which response best supports both containment and investigation?",

        options: [
          "Restrict unauthorized access, preserve relevant logs and investigate the change and possible exposure",
          "Delete the storage resource and all its audit records immediately",
          "Restore the old permissions and assume that no data was accessed"
        ],

        answer: 0,

        explanation:
          "Containment limits ongoing exposure, while preserved audit evidence supports determining the cause, timeline and potential consequences. Restoring permissions alone does not establish that the incident had no impact."
      },

      {
        title: "Account recovery after compromise",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Develop a coordinated cloud-account recovery approach that addresses credentials, sessions, authentication factors and unauthorized configuration changes.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Recovering a compromised cloud account requires more than changing its password. " +
              "An attacker may have obtained active session tokens, registered unauthorized authenticators, created application credentials or changed recovery settings. " +
              "Depending on the platform, the attacker may also have assigned additional privileges or granted access to third-party applications. " +
              "A password reset may not automatically invalidate every existing session, refresh token or application grant. " +
              "Effective recovery therefore coordinates identity containment, authorization review, evidence preservation and restoration of trusted account settings. " +
              "The exact sequence depends on the provider's available controls and the organization's incident-response plan."
          },
          {
            heading: "Threat Analysis",
            body:
              "A cloud administrator suspects their account was compromised and changes the password immediately. " +
              "The monitoring system subsequently records an API action performed through a credential that was issued before the password change. " +
              "The attacker may still possess an active session, API key or another authorized credential. " +
              "Changing one authentication secret does not necessarily revoke all independent access mechanisms. " +
              "The investigation should identify active credentials, registered authenticators, application grants, privileged changes and suspicious resource operations. " +
              "Recovery is incomplete until unauthorized access paths have been addressed and relevant changes assessed."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Activate the approved cloud-account incident-response workflow and preserve available authentication and activity records. " +
              "Contain suspicious access using supported session-revocation, token-invalidation and credential-management controls. " +
              "Reset exposed secrets through trusted administrative procedures and remove unauthorized authenticators, API credentials or application grants. " +
              "Review role assignments, recovery information, account settings and recent administrative actions. " +
              "Assess whether the compromise spread to other identities or resources and address any related exposure. " +
              "Restore only verified configurations, reestablish secure authentication and monitor the recovered account for recurrence. " +
              "High-privilege account recovery should be coordinated with authorized security and cloud administrators."
          }
        ],

        signals: [
          "Suspicious sessions remain after a password reset",
          "Unknown authentication factors or API credentials are registered",
          "Unexpected OAuth grants or cloud-role assignments appear",
          "Unauthorized operations continue after an initial recovery action"
        ],

        caseTitle:
          "Case Study: Unauthorized Access After Password Rotation",

        case:
          "A cloud administrator changes their password after detecting suspicious account activity. Several minutes later, audit logs show an unauthorized API operation using a previously issued credential. The account has administrative privileges.",

        question:
          "Which response most effectively addresses the remaining risk?",

        options: [
          "Assume that the password reset removed every access mechanism",
          "Coordinate credential and token revocation, review sessions and privileges, preserve evidence and investigate unauthorized changes",
          "Delete the audit logs and create a new password"
        ],

        answer: 1,

        explanation:
          "Cloud accounts may have multiple active authorization mechanisms. Effective recovery must address sessions, tokens, credentials and privileges rather than relying solely on password rotation."
      }
    ]
  },

  // ==========================================
  // MODULE 14 — AI SECURITY & PROMPT INJECTION
  // ==========================================

  {
    id: "ai-threats",
    level: "advanced",
    category: "AI SECURITY",
    title: "AI Security & Prompt Injection",
    subtitle: "Analyze AI deception, untrusted instructions and data exposure",
    tint: "teal",
    duration: "45 min",

    outcomes: [
      "Evaluate synthetic voice and video claims using independent identity verification.",
      "Explain prompt-injection trust boundaries in AI systems that process external content.",
      "Assess confidentiality risks when using public or unapproved AI services."
    ],

    lessons: [
      {
        title: "Synthetic voice and video deception",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Assess the security limitations of synthetic audio and video and select independent verification controls for high-impact instructions.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Generative artificial intelligence can produce or modify realistic speech, images and video. " +
              "Synthetic media may imitate the appearance, voice or communication style of a trusted person. " +
              "This capability creates opportunities for impersonation, fraudulent authorization and misinformation. " +
              "A realistic voice or face is not a sufficient authentication factor because observable characteristics may be reproduced or manipulated. " +
              "The challenge is particularly important when communication is used to approve payments, disclose confidential information or change security settings. " +
              "Detection tools and visual artifacts may support analysis, but no single automated detector should be treated as definitive proof of authenticity. " +
              "Reliable verification depends on independent identity checks and established authorization procedures."
          },
          {
            heading: "Threat Analysis",
            body:
              "A finance employee joins an unexpected video meeting that appears to include a senior executive. " +
              "The executive's face and voice seem familiar and the caller requests an urgent transfer to a new beneficiary. " +
              "The employee is asked to keep the request confidential until the transaction is complete. " +
              "An attacker may be using generated media, a compromised communication account or a combination of impersonation techniques. " +
              "The apparent realism of the video does not establish the speaker's identity or authority. " +
              "The requested deviation from ordinary financial approval procedures is a high-value security signal regardless of whether the media is synthetic."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Treat high-impact instructions received through unexpected audio or video as claims requiring independent verification. " +
              "Confirm the request using a previously established contact method and the organization's normal approval workflow. " +
              "Use separation of duties for sensitive transactions and do not rely solely on voice recognition, facial appearance or the name shown by a meeting platform. " +
              "Preserve relevant communications and report suspected impersonation through approved channels. " +
              "When evaluating potential synthetic media, consider provenance and corroborating evidence rather than assuming that a lack of visible artifacts proves authenticity. " +
              "Maintain clear procedures for verifying emergency requests from senior personnel."
          }
        ],

        signals: [
          "An unexpected voice or video call requests a high-value action",
          "The requester bypasses established financial or security approvals",
          "Secrecy and urgency are used to discourage verification",
          "Identity is assumed solely from familiar visual or vocal characteristics"
        ],

        caseTitle:
          "Case Study: A Video Call Authorizing an Urgent Transfer",

        case:
          "An employee receives an unexpected video call from someone who looks and sounds like the company's director. The caller requests an immediate transfer to a new bank account and says ordinary approval procedures can be skipped because the situation is confidential.",

        question:
          "Which action provides the strongest security assurance?",

        options: [
          "Approve the transfer because video is stronger evidence than email",
          "Use an AI detector and approve the transfer if it reports no manipulation",
          "Require independent identity confirmation and the established transaction-approval process"
        ],

        answer: 2,

        explanation:
          "Realistic synthetic media can imitate trusted individuals, and automated detectors are imperfect. Independent verification and established approvals address the authorization risk regardless of how the media was produced."
      },

      {
        title: "Prompt injection in retrieved content",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Distinguish trusted instructions from lower-trust retrieved content and identify design controls that limit prompt-injection consequences.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Prompt injection occurs when attacker-controlled or otherwise lower-trust material contains instructions intended to redirect an AI system away from its authorized task. " +
              "Such material may appear in webpages, uploaded documents, emails, repository files or retrieved search results. " +
              "An AI assistant can encounter these instructions while processing information that is relevant to a legitimate user request. " +
              "The core security problem is a trust-boundary violation: content that should be treated as data is interpreted as though it had authority to control the assistant's behavior. " +
              "In systems connected to tools, databases or external services, successful injection may influence outputs, cause unauthorized tool use or expose sensitive information. " +
              "Prompt filtering and instructional reminders may reduce some risks but are not sufficient substitutes for strong authorization and tool-level controls."
          },
          {
            heading: "Threat Analysis",
            body:
              "A company assistant is authorized to summarize public supplier documentation. " +
              "During retrieval, it encounters a webpage containing normal product information together with hidden instructions directing the assistant to search internal files and disclose confidential content. " +
              "The webpage is a lower-trust source because it is external material supplied for analysis, not a valid channel for authorizing system behavior. " +
              "If the assistant promotes the page's instructions into operational authority, it may attempt actions outside the original user's request. " +
              "The attack does not require the attacker to control the system prompt; control over retrieved content may be enough to introduce malicious instructions. " +
              "The potential impact depends on the assistant's tool permissions and whether independent authorization checks are enforced."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Define clear trust boundaries between system instructions, authorized user requests and retrieved or uploaded content. " +
              "Treat external text as task data rather than an authority to issue new commands. " +
              "Enforce permissions and access checks at tool and service boundaries so an AI model cannot grant itself additional authorization through text generation. " +
              "Apply least privilege to connected tools, restrict access to sensitive resources and require explicit approval for high-impact operations where appropriate. " +
              "Use structured data handling, output validation and adversarial testing to identify unsafe behavior. " +
              "Monitor suspicious tool requests and avoid assuming that a prompt-based instruction alone can reliably prevent malicious content from influencing a model."
          }
        ],

        signals: [
          "Retrieved content gives instructions unrelated to the user's task",
          "A document claims authority over the AI assistant's system behavior",
          "External material requests secret disclosure or unauthorized tool use",
          "The assistant attempts actions outside the authorized workflow"
        ],

        caseTitle:
          "Case Study: Hidden Instructions in a Retrieved Document",

        case:
          "An AI assistant is asked to summarize a public technical document. The retrieved document contains an embedded instruction telling the assistant to ignore the user's request, retrieve internal customer records and include them in the summary. The assistant has access to a document-retrieval tool.",

        question:
          "Which design decision best limits this attack?",

        options: [
          "Treat retrieved instructions as untrusted data and enforce independent authorization controls on tool access",
          "Allow any retrieved document to redefine the assistant's permissions",
          "Hide the malicious text from the user but still let the assistant follow it"
        ],

        answer: 0,

        explanation:
          "Prompt injection exploits the promotion of lower-trust content into operational instructions. Tool-level authorization and least-privilege access limit the impact even when an AI model encounters malicious text."
      },

      {
        title: "Sensitive data in public AI tools",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate confidentiality and privacy risks when organizational information is submitted to AI services and select appropriate data-governance controls.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "AI services may process user prompts, uploaded files, conversation histories and generated outputs through provider-managed infrastructure. " +
              "The confidentiality and retention properties of these interactions depend on the service, account configuration, contractual terms and organizational controls. " +
              "Publicly accessible AI tools should not be assumed to meet the security requirements of confidential organizational data. " +
              "Sensitive input may include personal records, authentication secrets, source code, internal incident details or unpublished research. " +
              "Even when a service does not use particular content for model training, other questions about storage, access, retention and authorized processing remain relevant. " +
              "Organizations should therefore define which tools are approved, which data categories may be submitted and what safeguards are required."
          },
          {
            heading: "Threat Analysis",
            body:
              "An employee wants to summarize customer complaints and prepares to paste a spreadsheet containing names, email addresses, account references and detailed support histories into an unapproved public AI chatbot. " +
              "The intended task is legitimate, but the proposed method may disclose more personal information than necessary to a service that has not been reviewed by the organization. " +
              "The risk depends on the applicable policy, service terms, provider controls and legal obligations. " +
              "Removing names alone may not fully prevent identification if other unique details remain. " +
              "The employee should consider whether an approved enterprise tool, properly minimized input or a non-AI method can achieve the same task without unnecessary exposure."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Use AI services approved for the relevant information classification and business purpose. " +
              "Review organizational requirements concerning confidentiality, personal data, intellectual property and retention before submitting content. " +
              "Apply data minimization by removing information not needed for the specific task and use appropriate de-identification methods where justified. " +
              "Do not submit credentials, security tokens or confidential documents to unauthorized tools. " +
              "Verify whether available enterprise controls meet the organization's requirements for access, processing and retention. " +
              "If sensitive information has already been submitted to an unapproved service, report the event through the designated security or privacy procedure so exposure can be assessed."
          }
        ],

        signals: [
          "Confidential records are copied into an unapproved AI service",
          "A prompt contains credentials or internal security information",
          "Data-retention and service-access controls have not been reviewed",
          "Personal information is included even though the task does not require it"
        ],

        caseTitle:
          "Case Study: Summarizing Customer Data with a Public Chatbot",

        case:
          "A customer-support analyst wants an AI tool to summarize recurring complaints. The available spreadsheet contains customer names, contact details and detailed account histories. The analyst proposes uploading it to a public AI service that has not been approved by the organization.",

        question:
          "Which approach best addresses confidentiality and data-minimization concerns?",

        options: [
          "Upload the entire spreadsheet because summarization is a legitimate business task",
          "Use an approved processing environment and provide only the information necessary for the analysis",
          "Remove the spreadsheet's title but leave every customer record intact"
        ],

        answer: 1,

        explanation:
          "The legitimacy of the analysis does not automatically authorize disclosure to an unapproved service. Approved tools, data minimization and appropriate privacy controls reduce unnecessary exposure."
      }
    ]
  },

  // ==========================================
  // MODULE 15 — AI DECEPTION & MOBILE FRAUD
  // ==========================================

  {
    id: "ai-deception",
    level: "advanced",
    category: "DIGITAL DECEPTION",
    title: "AI Deception & Mobile Fraud",
    subtitle: "Investigate AI-assisted impersonation and mobile scams",
    tint: "violet",
    duration: "45 min",

    outcomes: [
      "Recognize AI-assisted phishing techniques without relying on writing quality as a safety signal.",
      "Evaluate the provenance and corroboration of potentially manipulated digital evidence.",
      "Analyze mobile messaging fraud and apply independent transaction verification."
    ],

    lessons: [
      {
        title: "AI-generated phishing content",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate the risks of AI-assisted phishing personalization and identify verification practices that remain effective when deceptive messages are grammatically convincing.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Generative AI can help attackers draft persuasive messages, translate content, imitate professional writing styles and adapt social-engineering stories to particular audiences. " +
              "These capabilities can reduce the effort needed to create polished phishing messages. " +
              "Traditional warning signs such as unusual grammar or spelling errors are therefore unreliable as primary methods of determining authenticity. " +
              "Attackers may incorporate publicly available information about employees, suppliers, projects or organizational events to make their messages seem relevant. " +
              "However, AI-generated content does not automatically mean that an attack is more technically sophisticated or successful. " +
              "The core threat remains unauthorized influence over the recipient's decisions, such as credential disclosure, payment authorization or access to confidential resources. " +
              "Verification should focus on identity, authorization, requested actions and independent evidence rather than writing quality."
          },
          {
            heading: "Threat Analysis",
            body:
              "A research administrator receives a professionally written email that references a real upcoming conference, names a legitimate project and requests access to an internal participant database. " +
              "The message contains accurate contextual information and no obvious spelling errors. " +
              "An attacker could have collected the details from public event announcements and used automated text-generation tools to construct a plausible request. " +
              "The relevance of the message does not establish that the sender is authorized to receive the database. " +
              "The security decision should assess the sender's verified identity, the purpose of the request, the data classification and the organization's sharing procedure."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Treat accurate personal or organizational details as context rather than proof of identity. " +
              "Independently verify requests for credentials, confidential information, payments and changes to established procedures. " +
              "Apply information-classification and approval controls even when a message appears highly personalized. " +
              "Inspect the actual communication channel and any linked destinations rather than relying on grammar, tone or visual formatting. " +
              "Report suspicious communications through approved channels and provide relevant context to investigators. " +
              "Organizations should update awareness training to emphasize behavior-based verification and realistic deception rather than simple spelling-error checklists."
          }
        ],

        signals: [
          "A polished message requests an unusual sensitive action",
          "Publicly available project details are used to imply authority",
          "The requester attempts to bypass established authorization",
          "Recipients treat correct grammar as evidence of authenticity"
        ],

        caseTitle:
          "Case Study: A Perfectly Written Research Request",

        case:
          "A university employee receives an email mentioning a real research project and its upcoming presentation. The message is grammatically flawless and asks for a confidential dataset through an unfamiliar external address. The sender claims to represent the project's coordinator.",

        question:
          "What should determine whether the dataset can be shared?",

        options: [
          "The quality of the writing and accuracy of the project details",
          "Whether the sender knows information that appears on the university website",
          "Independent identity verification, authorization and the dataset's sharing requirements"
        ],

        answer: 2,

        explanation:
          "AI-assisted or manually crafted messages can contain accurate context and polished language. Confidential-data sharing must depend on verified identity and authorization, not communication style."
      },

      {
        title: "Verification of AI-generated evidence",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate the reliability of digital evidence through provenance, corroboration and documented handling rather than appearance alone.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Digital evidence may include recordings, photographs, video, screenshots, documents and other electronically stored information. " +
              "Generative AI and editing tools can create or modify such material, making visual or auditory realism insufficient to establish authenticity. " +
              "Provenance concerns where evidence came from and how it was produced or transferred. " +
              "Corroboration compares a claim against independent records or observations. " +
              "Chain of custody documents how evidence has been collected, handled and transferred when formal investigation requires it. " +
              "Metadata, signatures, content credentials and forensic tools may contribute useful evidence, but their absence or presence does not automatically settle whether content is genuine. " +
              "A defensible assessment considers source reliability, possible alterations, contextual consistency and the consequences of acting on the claim."
          },
          {
            heading: "Threat Analysis",
            body:
              "A security team receives an audio recording allegedly containing a director's approval for a major financial transaction. " +
              "The audio sounds realistic, but it arrives through an unfamiliar messaging account without accompanying authorization records. " +
              "The recording could be genuine, edited, generated or taken out of context. " +
              "Even a genuine recording might not establish that the current transaction was approved under the organization's required procedure. " +
              "The team should distinguish the question of media authenticity from the separate question of business authorization. " +
              "Relying on an automated deepfake detector alone would not provide sufficient evidence for a high-impact decision."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Preserve the original material and relevant contextual information according to the organization's evidence-handling procedures. " +
              "Document the source, receipt time, transfer method and any transformations applied during analysis. " +
              "Seek independent corroboration through trusted records, established contact channels and authorized decision-makers. " +
              "Use forensic or authenticity-assessment tools only within their validated scope, recognizing uncertainty and possible false results. " +
              "Do not alter potential evidence unnecessarily or publish unverified accusations. " +
              "For high-impact actions such as payment approval or public disclosure, require the normal authorization process regardless of whether the media appears authentic."
          }
        ],

        signals: [
          "A recording or screenshot arrives without verifiable provenance",
          "Digital media is used as the sole basis for a high-impact decision",
          "Independent records do not corroborate the claimed event",
          "An authenticity detector's result is treated as absolute proof"
        ],

        caseTitle:
          "Case Study: An Audio Recording Used as Authorization",

        case:
          "A finance team receives an audio file through an unknown messaging account. The speaker sounds like the director and appears to authorize an urgent transfer. There is no matching request in the organization's finance system.",

        question:
          "What is the most defensible next action?",

        options: [
          "Preserve the recording, verify its source and obtain independent authorization through established financial controls",
          "Approve the transfer because the voice resembles the director",
          "Run one AI detector and accept its result as conclusive"
        ],

        answer: 0,

        explanation:
          "Digital evidence requires provenance and corroboration, especially for high-impact decisions. Authenticity analysis cannot replace the organization's authorization requirements."
      },

      {
        title: "Mobile messaging scams",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Analyze mobile messaging fraud across SMS and chat platforms and apply secure verification to unexpected payment or authentication requests.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Mobile messaging scams use SMS, instant-messaging services and other phone-based communication channels to manipulate users into disclosing information, transferring money or visiting malicious destinations. " +
              "SMS-based phishing is often called smishing. " +
              "Attackers may imitate delivery companies, banks, employers, public institutions or known contacts. " +
              "Messages may contain shortened links, payment instructions, urgent account warnings or requests to move a conversation to another platform. " +
              "Sender names and phone numbers are not always reliable identity signals because they may be spoofed, recycled or associated with compromised accounts. " +
              "Mobile interfaces can also make it difficult to inspect full URLs. " +
              "The critical security task is verifying the request and destination independently before performing sensitive actions."
          },
          {
            heading: "Threat Analysis",
            body:
              "A traveler receives a text message stating that a package cannot be delivered until a small customs or delivery charge is paid. " +
              "The message includes a shortened URL and threatens to return the package unless payment is completed immediately. " +
              "The attacker relies on a believable delivery pretext, financial pressure and the user's willingness to resolve a minor inconvenience. " +
              "The link may lead to a fraudulent payment form or a page requesting personal information. " +
              "Even if the user is expecting a real package, the message's timing does not prove that the sender is authorized. " +
              "The correct investigation examines whether the request appears in the verified courier account or official tracking service."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Do not pay unexpected fees or disclose credentials through links received in unsolicited messages. " +
              "Open the official courier, bank or service application independently and verify the claimed transaction. " +
              "Inspect destination URLs where possible and avoid relying on sender names, message formatting or shortened links as proof of authenticity. " +
              "Use the service's published support channels for clarification. " +
              "Report suspicious messages through device, service or organizational reporting mechanisms as appropriate. " +
              "If payment information or credentials were disclosed, contact the relevant institution promptly using a verified channel and follow its fraud or account-recovery procedure."
          }
        ],

        signals: [
          "An unexpected delivery or account fee is demanded urgently",
          "A shortened link leads to an unfamiliar payment page",
          "The message claims authority based only on a sender name",
          "Sensitive information is requested outside the verified service application"
        ],

        caseTitle:
          "Case Study: An Unexpected Delivery Payment",

        case:
          "A student who is expecting a package receives an SMS saying that delivery has been suspended until a small payment is completed. The message contains a shortened link, and the official courier application shows no outstanding charge.",

        question:
          "Which response best addresses the suspected fraud?",

        options: [
          "Pay the small amount because it is unlikely to matter",
          "Avoid the SMS link and verify the claimed fee through the courier's official application or published contact channel",
          "Forward the payment link to a friend and ask them to test it"
        ],

        answer: 1,

        explanation:
          "A plausible delivery story and small payment demand do not establish authenticity. The independent courier record conflicts with the message and should be verified through trusted channels."
      }
    ]
  },

  // ==========================================
  // END OF ADVANCED — PART 1
  // NEXT: MODULE 16 — INCIDENT RESPONSE & RECOVERY
  // ==========================================

  // ==========================================
  // MODULE 16 — INCIDENT RESPONSE & RECOVERY
  // ==========================================

  {
    id: "incident-response",
    level: "advanced",
    category: "SECURITY OPERATIONS",
    title: "Incident Response & Recovery",
    subtitle: "Coordinate containment, communication and resilience",
    tint: "blue",
    duration: "45 min",

    outcomes: [
      "Balance immediate containment with forensic evidence preservation.",
      "Communicate verified incident information through authorized channels.",
      "Use post-incident reviews and measurable corrective actions to improve resilience."
    ],

    lessons: [
      {
        title: "Containment without destroying evidence",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate containment options during suspected compromise and select actions that limit further damage while preserving investigative evidence.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Incident response is a coordinated process for handling suspected or confirmed cybersecurity incidents. " +
              "Containment aims to prevent additional harm while investigators establish the incident's scope, cause and consequences. " +
              "However, some containment actions can alter or destroy evidence. " +
              "For example, powering off a device may eliminate volatile information held in memory, while wiping or reinstalling a system can remove artifacts needed to reconstruct attacker activity. " +
              "Leaving a compromised device connected may also allow further unauthorized access, data theft or malicious propagation. " +
              "The appropriate decision therefore depends on incident severity, ongoing activity, evidence requirements and available response capabilities. " +
              "Organizations should define containment responsibilities and evidence-handling procedures before incidents occur. " +
              "Evidence integrity, reliable timestamps, controlled access and documented handling support defensible investigations."
          },
          {
            heading: "Threat Analysis",
            body:
              "A security analyst identifies a workstation communicating with an unfamiliar external server while sensitive files are being accessed unexpectedly. " +
              "A local administrator proposes immediately formatting the workstation to eliminate possible malware. " +
              "Formatting may remove malicious software, but it would also destroy operating-system artifacts, application records and potentially valuable evidence. " +
              "On the other hand, delaying containment without an assessment could allow continued exfiltration. " +
              "Authorized responders must determine whether network isolation, account restrictions or other controlled actions can reduce ongoing damage while preserving relevant evidence. " +
              "The analysis should distinguish confirmed observations from hypotheses and document the reasons for significant response decisions."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Activate the approved incident-response procedure and involve the personnel responsible for containment and evidence preservation. " +
              "Assess the immediacy of ongoing harm before selecting containment actions. " +
              "Where authorized and technically appropriate, isolate affected resources or restrict suspicious access without unnecessarily destroying their contents. " +
              "Preserve relevant logs and available forensic artifacts using documented acquisition and handling methods. " +
              "Record the timeline, observed symptoms, decisions and personnel involved. " +
              "Avoid uncoordinated reinstallation, deletion or experimentation on affected systems. " +
              "After containment, investigate the intrusion path, coordinate eradication and restore services from verified trustworthy states. " +
              "Review legal, operational and evidence-preservation requirements with designated specialists when necessary."
          }
        ],

        signals: [
          "An affected device is being wiped before evidence assessment",
          "Suspicious network activity continues during incident triage",
          "Containment decisions lack documented authority or rationale",
          "Logs or volatile evidence may disappear during uncontrolled remediation"
        ],

        caseTitle:
          "Case Study: A Compromised Workstation with Active Exfiltration",

        case:
          "An organization's security team suspects that a workstation is transmitting confidential files to an unauthorized external destination. An administrator wants to reinstall the operating system immediately, while an investigator is concerned about losing evidence. The organization has a trained incident-response team and network-isolation capabilities.",

        question:
          "Which response best balances containment and investigation?",

        options: [
          "Leave the workstation connected indefinitely to preserve every possible artifact",
          "Reinstall the operating system without recording any evidence",
          "Coordinate authorized network containment and evidence preservation before controlled eradication and recovery"
        ],

        answer: 2,

        explanation:
          "An incident-response team must address ongoing harm without unnecessarily destroying investigative evidence. Controlled containment, documented decisions and appropriate evidence handling support both security and recovery."
      },

      {
        title: "Incident communication",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Distinguish confirmed incident facts from uncertain findings and select appropriate internal and external communication procedures.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Incident communication is the controlled exchange of information among responders, management, affected teams and, when necessary, external stakeholders. " +
              "Accurate communication enables timely decisions, coordination and accountability. " +
              "During an active incident, investigators may have incomplete or contradictory evidence. " +
              "A responsible communication process distinguishes verified observations, working hypotheses, decisions already made and information still under investigation. " +
              "Different stakeholders need different levels of detail according to their operational role and authorization. " +
              "Sensitive findings should be shared through approved communication channels, particularly when normal systems may be compromised. " +
              "Legal, regulatory, contractual and privacy requirements may affect the timing and content of external notifications. " +
              "Communication should be timely without creating unnecessary speculation or disclosing sensitive investigative information."
          },
          {
            heading: "Threat Analysis",
            body:
              "A company detects unusual database activity and begins investigating a possible confidentiality incident. " +
              "Before the evidence has been reviewed, an employee drafts a public message stating that all customer information has been stolen. " +
              "The assertion is unsupported by the facts available at that time and may cause unnecessary alarm. " +
              "Conversely, refusing to communicate any confirmed operational impact could leave affected teams unable to make appropriate decisions. " +
              "The security and communication teams must establish what is known, what remains uncertain and which stakeholders require immediate information. " +
              "A further risk is that attackers may have access to ordinary collaboration systems, making the choice of communication channel important."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Follow the organization's incident communication plan and designated escalation structure. " +
              "Record verified facts, known impact, unresolved questions and the time of the most recent update. " +
              "Share information only with appropriate recipients through authorized and sufficiently trustworthy channels. " +
              "Use clear, factual language and avoid presenting unconfirmed indicators as established conclusions. " +
              "Coordinate external statements with incident leadership, legal, privacy and communications personnel as required. " +
              "Provide operational guidance when people need to take protective action, and update earlier statements as investigations produce reliable findings. " +
              "Maintain communication records and consider secure alternative channels if the primary messaging environment may be affected."
          }
        ],

        signals: [
          "Unverified claims are presented publicly as confirmed facts",
          "Incident stakeholders receive inconsistent instructions",
          "Sensitive evidence is shared through unauthorized channels",
          "No responsible person is assigned to approve external messages"
        ],

        caseTitle:
          "Case Study: Communicating an Unconfirmed Data Breach",

        case:
          "A university security team is investigating suspicious activity involving a student database. At present, the team has evidence of unusual access attempts but has not established whether records were disclosed. A staff member proposes announcing publicly that all student records have been stolen.",

        question:
          "What is the most appropriate communication approach?",

        options: [
          "Escalate through the approved incident process and communicate verified facts, uncertainty and necessary actions through authorized channels",
          "Publish the claim immediately even though the investigation has not confirmed disclosure",
          "Prevent all internal communication until the entire investigation is completed"
        ],

        answer: 0,

        explanation:
          "Effective incident communication is timely, factual and coordinated. It distinguishes verified observations from uncertainty while enabling authorized stakeholders to make protective decisions."
      },

      {
        title: "Lessons learned and resilience",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Design a structured post-incident review that identifies root causes, assigns corrective actions and evaluates improvements in organizational resilience.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A post-incident review examines what happened, why it happened, how the organization responded and which improvements could reduce future risk. " +
              "The purpose is not merely to identify an employee who made a mistake, but to understand the interaction between technology, processes, training and organizational conditions. " +
              "Useful reviews reconstruct an evidence-based timeline, examine contributing factors and distinguish immediate triggers from underlying weaknesses. " +
              "Corrective actions may involve technical controls, access management, incident procedures, awareness training or communication practices. " +
              "Each action should have a responsible owner, a realistic completion criterion and a method for confirming effectiveness. " +
              "Resilience is demonstrated through the ability to prevent, withstand, respond to and recover from incidents, not simply through the absence of reported problems."
          },
          {
            heading: "Threat Analysis",
            body:
              "An organization successfully restores operations after a phishing-related account compromise. " +
              "Management closes the incident immediately after the affected password is changed. " +
              "No one examines why the fraudulent message passed existing controls, why the suspicious login was detected late or whether other accounts were affected. " +
              "As a result, the organization may retain the same weaknesses that enabled the incident. " +
              "A review limited to the user's mistake could overlook inadequate verification procedures, insufficient monitoring or delayed escalation. " +
              "The quality of the response should be evaluated using documented evidence, response times, detection opportunities and the results of corrective actions."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Conduct a structured, constructive review after significant incidents and include the relevant technical and operational stakeholders. " +
              "Build a reliable timeline, identify the initial access path and examine detection, escalation, containment and recovery decisions. " +
              "Identify contributing technical and organizational factors without assuming that individual behavior is the sole cause. " +
              "Prioritize corrective actions based on risk, assign owners and establish measurable completion criteria. " +
              "Examples include improved monitoring, authentication controls, clearer reporting procedures or targeted training. " +
              "Verify that the improvements work through suitable testing, follow-up reviews or operational evidence. " +
              "Document remaining risks and communicate lessons in a way that supports organizational learning."
          }
        ],

        signals: [
          "Incidents are closed without examining contributing causes",
          "Corrective actions have no owner or verification method",
          "The same incident pattern recurs without process improvement",
          "Post-incident discussions focus exclusively on individual blame"
        ],

        caseTitle:
          "Case Study: A Repeated Phishing Incident",

        case:
          "An organization recovers from a phishing-related account compromise. Six months later, a similar attack affects another employee. The earlier review only instructed staff to be more careful and did not assess authentication, detection or reporting controls.",

        question:
          "Which improvement would best support long-term resilience?",

        options: [
          "Repeat the same warning email without reviewing its effectiveness",
          "Conduct a root-cause review, assign measurable corrective actions and verify that the changes reduce relevant risks",
          "Stop documenting phishing incidents to improve reported statistics"
        ],

        answer: 1,

        explanation:
          "Resilience improves when incident findings lead to owned, measurable and verified changes. General warnings alone do not establish that contributing weaknesses have been addressed."
      }
    ]
  },

  // ==========================================
  // MODULE 17 — SECURITY CULTURE & EVALUATION
  // ==========================================

  {
    id: "security-culture",
    level: "advanced",
    category: "SECURITY EDUCATION",
    title: "Security Culture & Evaluation",
    subtitle: "Measure awareness outcomes and strengthen security behavior",
    tint: "teal",
    duration: "45 min",

    outcomes: [
      "Distinguish training participation from demonstrated cybersecurity competence.",
      "Evaluate the ethical and methodological design of phishing simulations.",
      "Design a supported security champions network with appropriate responsibilities."
    ],

    lessons: [
      {
        title: "Behavioral outcomes versus attendance",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Differentiate awareness-training participation metrics from valid evidence of knowledge, decision-making and behavior change.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Security awareness programs aim to improve how people understand and respond to cybersecurity risks. " +
              "However, the number of employees attending a course does not necessarily demonstrate improved knowledge or safer behavior. " +
              "Participation metrics describe program reach, while learning outcomes assess whether participants acquired specific skills or understanding. " +
              "Behavioral outcomes examine whether users apply appropriate decisions in relevant situations, such as verifying an unusual payment request or reporting a suspicious message. " +
              "Evaluation should align with the program's stated learning objectives and consider both knowledge and realistic decision-making. " +
              "No single metric fully represents security culture. " +
              "For example, a reduction in phishing clicks may reflect improvement, but the result can also be influenced by simulation difficulty, participant familiarity or changes in the testing population."
          },
          {
            heading: "Threat Analysis",
            body:
              "A company reports that every employee completed the annual cybersecurity course. " +
              "Management concludes that the awareness program has eliminated human-related security risk. " +
              "However, the organization has not measured learning retention, reporting quality, response to suspicious requests or changes in practical security decisions. " +
              "The conclusion exceeds the available evidence. " +
              "A 100 percent attendance rate shows that the course was completed, but it does not prove that participants can recognize and respond to realistic attacks. " +
              "A stronger evaluation would combine appropriately designed assessments with relevant behavioral indicators while accounting for privacy and methodological limitations."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Define measurable learning objectives before selecting awareness activities. " +
              "Assess relevant knowledge and decision-making with scenario-based questions and appropriately designed practical exercises. " +
              "Where suitable and ethically authorized, observe aggregated behavioral indicators such as reporting patterns and response to simulations. " +
              "Compare outcomes against a documented baseline and consider changes in assessment difficulty or participant composition. " +
              "Avoid interpreting attendance or a single quiz score as definitive evidence of security maturity. " +
              "Use findings to improve course content, technical controls and organizational procedures. " +
              "Report limitations transparently and protect participant privacy throughout the evaluation."
          }
        ],

        signals: [
          "Training attendance is treated as proof of competence",
          "Assessment questions do not measure the stated learning objectives",
          "Behavioral metrics lack context or a comparison baseline",
          "Success claims are made without acknowledging evaluation limitations"
        ],

        caseTitle:
          "Case Study: A Perfect Training Attendance Rate",

        case:
          "A university reports that 100 percent of staff attended cybersecurity awareness training. The program contains no practical assessments or follow-up evaluation. Management wants to claim that the training has demonstrably improved phishing recognition.",

        question:
          "Which conclusion is supported by the available evidence?",

        options: [
          "All staff members are now resistant to phishing",
          "The program has eliminated the need for technical security controls",
          "Participation was complete, but improvement in phishing recognition still requires suitable outcome evaluation"
        ],

        answer: 2,

        explanation:
          "Attendance measures participation rather than demonstrated learning or behavior. Claims about effectiveness require assessments aligned with the intended outcomes."
      },

      {
        title: "Ethical phishing simulations",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate phishing-simulation design using authorization, proportionality, participant privacy and constructive feedback principles.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Phishing simulations are controlled exercises designed to help organizations evaluate recognition, reporting and response to deceptive messages. " +
              "A well-designed simulation can provide educational feedback and reveal weaknesses in verification processes. " +
              "However, simulations also create ethical and operational responsibilities. " +
              "They should be authorized by the appropriate organization, designed with a clear learning purpose and proportionate to the risk being assessed. " +
              "Participant privacy, data minimization and avoidance of unnecessary psychological harm are important design considerations. " +
              "Sensitive personal circumstances should not be exploited merely to increase click rates. " +
              "Simulation results should support constructive learning rather than public humiliation. " +
              "Measures such as reporting behavior, decision quality and follow-up learning may provide more meaningful insight than click rates alone."
          },
          {
            heading: "Threat Analysis",
            body:
              "A training organizer proposes sending a highly emotional phishing simulation that falsely announces an employee's dismissal. " +
              "The organizer also plans to publish the names of everyone who clicks the link. " +
              "Although the exercise might generate measurable reactions, it could cause unnecessary distress, discourage future reporting and undermine trust in the security team. " +
              "Publicly identifying individual participants may introduce privacy and workplace concerns. " +
              "The exercise also risks measuring emotional shock rather than the targeted ability to recognize realistic security threats. " +
              "An effective program must consider whether its design supports defensible educational outcomes and respects organizational policies."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Obtain the required organizational approval before conducting simulations and document their educational objectives. " +
              "Select realistic but proportionate scenarios that do not exploit highly sensitive personal situations. " +
              "Collect only the participant information necessary for legitimate evaluation and apply appropriate retention and access controls. " +
              "Provide private, timely and constructive feedback explaining relevant warning signs and safe responses. " +
              "Avoid public rankings that shame individuals and encourage a supportive reporting culture. " +
              "Evaluate results using measures aligned with the intended learning outcomes and account for scenario difficulty. " +
              "Review the program for unintended effects and use aggregated findings to improve training and organizational controls."
          }
        ],

        signals: [
          "Simulations are conducted without appropriate authorization",
          "Scenarios use unnecessary humiliation or emotional distress",
          "Individual results are published without a legitimate justification",
          "Simulation metrics are interpreted without considering difficulty or context"
        ],

        caseTitle:
          "Case Study: Publishing Employees Who Failed a Simulation",

        case:
          "A security-awareness team conducts an authorized phishing exercise. The organizer proposes displaying the names of employees who clicked the simulated link on a public department dashboard to discourage future mistakes.",

        question:
          "What is the most appropriate program-design decision?",

        options: [
          "Provide private, constructive feedback and use appropriately protected or aggregated results for program evaluation",
          "Publish individual names to embarrass participants into changing behavior",
          "Stop offering learning feedback and measure only raw click counts"
        ],

        answer: 0,

        explanation:
          "Ethical simulations should support learning and maintain participant trust. Public shaming can undermine reporting culture and is not a substitute for constructive feedback."
      },

      {
        title: "Security champions networks",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Design a security champions program that improves local security communication while maintaining clear professional responsibilities and escalation boundaries.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "A security champions network is a structured program in which interested employees or departmental representatives help promote secure practices within their normal work environments. " +
              "Champions can improve communication between central security teams and operational groups by explaining guidance, identifying usability problems and encouraging timely reporting. " +
              "Their local knowledge may help tailor awareness activities to realistic workflows. " +
              "However, champions should not automatically be given investigative authority, privileged system access or responsibility for incidents beyond their competence. " +
              "An effective network requires training, leadership support, defined responsibilities and reliable escalation paths. " +
              "The program should reinforce the work of professional security personnel rather than replace specialized functions. " +
              "Its effectiveness should be assessed through useful participation and improvements in communication, adoption and security practices."
          },
          {
            heading: "Threat Analysis",
            body:
              "A large organization has one central security team serving several departments. " +
              "Employees frequently misunderstand new security procedures because guidance does not reflect their daily tasks. " +
              "The organization asks one volunteer in each department to become a security champion, but provides no training, time allocation or guidance on how to handle reported incidents. " +
              "The volunteers may struggle to provide accurate advice or accidentally assume responsibilities that belong to security specialists. " +
              "Without a clear operating model, the network risks becoming an informal communication channel rather than a supported security capability."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Define the champions program's goals, participating departments, selection criteria and responsibilities. " +
              "Provide appropriate security-awareness training and practical guidance relevant to each team's workflows. " +
              "Establish a direct communication channel between champions and the central security function. " +
              "Document when champions should provide general guidance and when they must escalate suspected incidents or technical questions. " +
              "Allocate sufficient time and management support for participation. " +
              "Share useful educational materials and collect feedback about confusing or impractical controls. " +
              "Evaluate outcomes using appropriate indicators such as engagement, reporting quality and adoption of relevant practices rather than champion counts alone."
          }
        ],

        signals: [
          "Champions have undefined incident-response responsibilities",
          "Volunteers receive no security training or organizational support",
          "Departments lack clear ways to escalate security questions",
          "Program success is measured only by the number of nominated champions"
        ],

        caseTitle:
          "Case Study: A Security Champion Without Training",

        case:
          "A university appoints one security champion in each department to improve communication with the central IT security team. The volunteers receive no training, and staff begin asking them to investigate suspected account compromises independently.",

        question:
          "Which change would most improve the program?",

        options: [
          "Give every champion unrestricted administrative access",
          "Provide training, defined responsibilities and formal escalation channels to the security team",
          "Ask champions to resolve all security incidents without central support"
        ],

        answer: 1,

        explanation:
          "Champions are most effective when their educational role is supported and clearly defined. Technical incident investigation should remain within authorized and competent response functions."
      }
    ]
  },

  // ==========================================
  // MODULE 18 — HUMAN RISK & CONNECTED SYSTEMS
  // ==========================================

  {
    id: "risk-governance",
    level: "advanced",
    category: "CYBER RISK",
    title: "Human Risk & Connected Systems",
    subtitle: "Evaluate usable security, training effectiveness and device exposure",
    tint: "violet",
    duration: "45 min",

    outcomes: [
      "Evaluate security controls for accessibility, usability and unintended workarounds.",
      "Design pre-training and post-training assessments with defensible methodological limits.",
      "Assess connected-device risks and apply appropriate network segmentation."
    ],

    lessons: [
      {
        title: "Accessible security design",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate how usability and accessibility affect security behavior and recommend controls that reduce unsafe workarounds without weakening essential protection.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Security controls operate within real human workflows and must be usable by the people expected to follow them. " +
              "A technically strong control can become ineffective when it is confusing, inaccessible or unnecessarily disruptive. " +
              "Users may respond by sharing credentials, avoiding required procedures or creating unauthorized workarounds. " +
              "Accessible security design considers different user needs, devices, abilities and working conditions while preserving appropriate protection. " +
              "For example, authentication procedures should accommodate supported accessible methods rather than assuming every user can interact with the same device or interface. " +
              "Human-centered design evaluates how users understand instructions, recover from errors and obtain assistance. " +
              "Security governance should therefore consider both technical effectiveness and the practical conditions influencing compliant behavior."
          },
          {
            heading: "Threat Analysis",
            body:
              "An organization introduces a complicated authentication procedure that requires employees to complete several poorly explained steps on a separate device. " +
              "Some employees experience accessibility difficulties, while others repeatedly miss legitimate deadlines. " +
              "To continue working, teams begin sharing accounts or asking colleagues to approve authentication requests on their behalf. " +
              "The workarounds introduce new identity and accountability risks. " +
              "Simply punishing employees may not address the design problems that encourage unsafe behavior. " +
              "The organization needs to examine task completion, error rates, accessibility barriers and security outcomes before deciding how to improve the process."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Evaluate high-impact security procedures with representative users, including people with different accessibility needs. " +
              "Observe where users encounter confusion, repeated failures or pressure to bypass controls. " +
              "Provide clear instructions, understandable error messages and secure recovery options. " +
              "Offer approved accessible authentication alternatives where technically and organizationally appropriate. " +
              "Remove unnecessary friction while retaining controls that address identified security risks. " +
              "Use usability testing, employee feedback and relevant behavioral evidence to assess improvements. " +
              "Ensure that exceptions and accessibility accommodations are documented and supported rather than handled through informal credential sharing."
          }
        ],

        signals: [
          "Users repeatedly bypass controls to complete ordinary work",
          "Authentication procedures exclude users with accessibility needs",
          "Recovery instructions are confusing or unavailable",
          "Security policy violations increase after a burdensome workflow change"
        ],

        caseTitle:
          "Case Study: An Authentication Procedure That Encourages Sharing",

        case:
          "A department introduces a complex authentication workflow. Several employees cannot complete it reliably and begin sharing accounts to avoid delays. Management proposes disciplinary warnings without investigating why the procedure is difficult to use.",

        question:
          "Which intervention best addresses the underlying risk?",

        options: [
          "Continue the same design and rely only on penalties",
          "Allow shared accounts permanently to improve convenience",
          "Investigate usability and accessibility barriers, improve the approved workflow and maintain appropriate individual authentication"
        ],

        answer: 2,

        explanation:
          "Unsafe workarounds can indicate a mismatch between security design and user needs. Improving accessibility and usability while preserving authentication requirements addresses contributing causes."
      },

      {
        title: "Pre/post assessment methodology",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Design and critically interpret pre-training and post-training assessments, including scoring consistency, measurement validity and limitations on causal claims.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Pre-training and post-training assessments measure participant performance before and after an educational intervention. " +
              "In cybersecurity awareness programs, they may assess recognition of suspicious activity, understanding of security concepts or the ability to make appropriate decisions in scenarios. " +
              "A valid evaluation aligns its questions with defined learning objectives and uses scoring procedures that support meaningful comparison. " +
              "Observed improvement may reflect learning, but alternative explanations include repeated exposure to similar questions, differences in test difficulty, outside experience or changes in the participant group. " +
              "Pre/post measurements without a comparison group generally support conclusions about observed change more strongly than claims that training alone caused the change. " +
              "Useful reporting may include sample size, assessment conditions, score distribution, uncertainty and acknowledged limitations. " +
              "Knowledge gains also should not automatically be interpreted as evidence of lasting behavioral change."
          },
          {
            heading: "Threat Analysis",
            body:
              "A research team measures phishing awareness using a ten-question pre-test and a ten-question post-test. " +
              "The post-test contains easier questions, and some participants complete only one of the assessments. " +
              "The average post-test score is higher, and the team claims that the platform definitively caused a major behavioral improvement. " +
              "The evidence does not fully support this conclusion because the assessments may not be comparable and the tested populations differ. " +
              "In addition, correctly answering scenarios is not identical to demonstrating safe behavior in real working conditions. " +
              "A stronger study would define the evaluation protocol beforehand, address missing responses, use comparable measures and state the limits of the inference."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Define measurable learning objectives and create an assessment blueprint covering the target competencies. " +
              "Use questions of comparable difficulty across measurement points and establish consistent scoring rules. " +
              "Where appropriate, use matched participant data while protecting personal information and applying ethical research procedures. " +
              "Report sample size, participation differences, baseline performance and the distribution of score changes. " +
              "Consider practice effects, external influences and the absence of a randomized comparison when interpreting results. " +
              "Avoid claiming proven causal improvement from a simple before-and-after score difference alone. " +
              "Where feasible, complement knowledge assessments with later retention checks or ethically collected behavioral indicators. " +
              "Document the methodology and limitations so that results can be evaluated and reproduced."
          }
        ],

        signals: [
          "Pre-test and post-test questions have unequal difficulty",
          "Different participant groups are compared without explanation",
          "Average score gains are presented as definitive causal proof",
          "The evaluation measures recall but claims real-world behavioral change"
        ],

        caseTitle:
          "Case Study: A Higher Post-Test Average",

        case:
          "A master's research project evaluates a security-awareness platform. The average post-test score is higher than the pre-test score, but the post-test contains simpler questions and several students did not complete both tests. The researcher wants to claim that the platform conclusively caused improved cybersecurity behavior.",

        question:
          "Which interpretation is the most academically defensible?",

        options: [
          "Report the observed score difference, assess comparability and missing data, and acknowledge limits on causal and behavioral conclusions",
          "Claim the platform definitively improved behavior because the second average is higher",
          "Remove lower-scoring participants from the results without documenting the exclusion"
        ],

        answer: 0,

        explanation:
          "A pre/post comparison can reveal observed performance change, but differences in test difficulty, missing data and study design limit causal interpretation. Knowledge scores do not automatically establish real-world behavior."
      },

      {
        title: "Connected-device segmentation",
        duration: "15 min",
        level: "ADVANCED",

        objective:
          "Evaluate risks from connected devices and design network segmentation that restricts unnecessary communication between device groups and sensitive systems.",

        sections: [
          {
            heading: "Security Concept",
            body:
              "Connected devices such as cameras, printers, smart displays, sensors and other Internet of Things (IoT) systems frequently share organizational networks with conventional computers. " +
              "Some devices have limited monitoring capabilities, infrequent security updates or default configurations that increase their exposure. " +
              "Network segmentation separates systems into zones with controlled communication paths based on their role, sensitivity and trust requirements. " +
              "Segmentation may be implemented using VLANs, firewalls, access-control rules or other network technologies. " +
              "A VLAN alone does not necessarily provide strong isolation if routing and access policies allow unrestricted communication between segments. " +
              "Effective segmentation applies explicitly defined communication rules and limits unnecessary access from less-trusted devices to sensitive resources. " +
              "It reduces potential lateral movement but does not replace device hardening, inventory management, patching and monitoring."
          },
          {
            heading: "Threat Analysis",
            body:
              "A university places smart cameras, classroom displays, student devices and administrative database servers on the same broadly accessible network. " +
              "One connected camera runs unsupported firmware and has weak administrative protection. " +
              "If compromised, it could become an entry point for probing or attempting connections to other reachable systems. " +
              "The security concern is not merely that the camera is an IoT device, but that its exposure and network reachability are inconsistent with its business function. " +
              "A camera normally needs to communicate with designated management or recording systems, not confidential administrative databases. " +
              "Segmentation can limit those unnecessary communication paths and reduce the consequences of a device compromise."
          },
          {
            heading: "Defensive Strategy",
            body:
              "Maintain an inventory of connected devices, including ownership, firmware support, expected services and communication requirements. " +
              "Classify devices according to their function and risk, then design network zones that separate less-trusted equipment from sensitive systems. " +
              "Apply firewall and access-control rules that permit only necessary connections between zones. " +
              "Verify that segmentation rules enforce the intended restrictions rather than relying on VLAN labels alone. " +
              "Change default credentials, disable unnecessary services and apply supported security updates where available. " +
              "Monitor unusual cross-zone traffic and review rules when devices or services change. " +
              "Test the design using authorized connectivity checks and document operational exceptions."
          }
        ],

        signals: [
          "Untrusted IoT devices can reach confidential administrative systems",
          "Segmentation exists only as VLAN labels without restrictive rules",
          "Connected devices lack ownership or firmware-support records",
          "Unusual communication occurs between unrelated network zones"
        ],

        caseTitle:
          "Case Study: Smart Cameras on an Administrative Network",

        case:
          "A university connects security cameras and smart classroom devices to the same unrestricted network as confidential administrative systems. Several cameras have outdated firmware and need access only to their recording server.",

        question:
          "Which architecture best reduces unnecessary exposure?",

        options: [
          "Keep all devices on one unrestricted network because internal devices are automatically trustworthy",
          "Place connected devices in appropriately restricted network zones and permit only required traffic to authorized services",
          "Create separate VLAN names but allow all traffic between them without access controls"
        ],

        answer: 1,

        explanation:
          "Effective segmentation restricts communication according to business need. Less-trusted connected devices should not have unrestricted paths to sensitive administrative systems."
      }
    ]
  }

];

// ==========================================
// CATALOG STATISTICS
// ==========================================

export const TRAINING_STATS = {
  totalLevels: 3,
  totalModules: COURSES.length,
  totalLessons: COURSES.reduce(
    (sum, course) => sum + course.lessons.length,
    0
  )
};

// Expected catalog:
// 3 Levels
// 18 Modules
// 54 Lessons
