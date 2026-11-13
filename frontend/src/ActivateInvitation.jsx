
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function ActivateInvitation({ onLogin, onWelcome }) {
    const invitationToken =
        new URLSearchParams(window.location.search).get("token") || "";

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [activated, setActivated] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function checkInvitation() {
            if (!invitationToken) {
                setError("Invitation link is missing a token.");
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `${API_URL}/invitations/${encodeURIComponent(invitationToken)}`
                );

                const data = await response.json().catch(() => ({}));

                if (!response.ok) {
                    throw new Error(
                        typeof data.detail === "string"
                            ? data.detail
                            : "This invitation is invalid or expired."
                    );
                }

                if (!cancelled) {
                    setFullName(data.full_name || "");
                    setEmail(data.email || "");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Cannot reach the backend server.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        checkInvitation();

        return () => {
            cancelled = true;
        };
    }, [invitationToken]);

    async function handleActivate(event) {
        event.preventDefault();
        setError("");

        if (fullName.trim().length < 2) {
            setError("Please enter your full name.");
            return;
        }

        if (password.length < 12) {
            setError("Password must contain at least 12 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(`${API_URL}/invitations/activate`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    token: invitationToken,
                    full_name: fullName.trim(),
                    password: password,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    typeof data.detail === "string"
                        ? data.detail
                        : "Activation failed."
                );
            }

            setActivated(true);

            window.history.replaceState({}, "", "/activate-invitation");

            setPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(err.message || "Cannot reach the backend server.");
        } finally {
            setSubmitting(false);
        }
    }

    // Styles appliqués uniquement à cette page.
    const pageStyle = {
        minHeight: "100dvh",
        height: "auto",
        boxSizing: "border-box",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflowY: "auto",
    };

    const cardStyle = {
        width: "100%",
        maxWidth: "540px",
        margin: "0 auto",
        padding: "24px 32px",
        boxSizing: "border-box",
    };

    const inputStyle = {
        width: "100%",
        height: "44px",
        minHeight: "44px",
        padding: "8px 14px",
        boxSizing: "border-box",
        marginTop: "5px",
        marginBottom: "0",
    };

    const labelStyle = {
        display: "block",
        marginBottom: "0",
        fontWeight: 600,
    };

    const fieldStyle = {
        marginBottom: "13px",
    };

    return (
        <div className="login-page" style={pageStyle}>
            <div className="login-card" style={cardStyle}>

                {/* LOGO */}
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        marginBottom: "8px",
                    }}
                >
                    <ShieldCheck size={38} color="#2563eb" />
                </div>

                {/* TITLE */}
                <h1
                    style={{
                        marginTop: 0,
                        marginBottom: "4px",
                        textAlign: "center",
                    }}
                >
                    Security Awareness
                </h1>

                <p
                    className="subtitle"
                    style={{
                        marginTop: 0,
                        marginBottom: "22px",
                        textAlign: "center",
                    }}
                >
                    Activate your invited account
                </p>

                {loading ? (
                    <p role="status">
                        Checking invitation...
                    </p>
                ) : activated ? (
                    <div>
                        <p
                            className="login-message success"
                            role="status"
                        >
                            Your account has been activated successfully.
                        </p>

                        <button type="button" onClick={onLogin}>
                            Go to Login
                        </button>
                    </div>
                ) : error && !email ? (
                    <div>
                        <p className="login-message" role="alert">
                            {error}
                        </p>

                        <button type="button" onClick={onWelcome}>
                            Back to Welcome
                        </button>
                    </div>
                ) : (
                    <form
                        onSubmit={handleActivate}
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 0,
                        }}
                    >

                        {/* FULL NAME */}
                        <div style={fieldStyle}>
                            <label
                                htmlFor="invitedFullName"
                                style={labelStyle}
                            >
                                Full Name
                            </label>

                            <input
                                id="invitedFullName"
                                value={fullName}
                                onChange={(event) =>
                                    setFullName(event.target.value)
                                }
                                autoComplete="name"
                                style={inputStyle}
                                required
                            />
                        </div>

                        {/* EMAIL */}
                        <div style={fieldStyle}>
                            <label
                                htmlFor="invitedEmail"
                                style={labelStyle}
                            >
                                Email Address
                            </label>

                            <input
                                id="invitedEmail"
                                type="email"
                                value={email}
                                readOnly
                                style={inputStyle}
                            />
                        </div>

                        {/* PASSWORD */}
                        <div style={fieldStyle}>
                            <label
                                htmlFor="invitedPassword"
                                style={labelStyle}
                            >
                                Create Password
                            </label>

                            <input
                                id="invitedPassword"
                                type="password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                minLength={12}
                                style={inputStyle}
                                required
                            />

                            <p
                                className="password-help"
                                style={{
                                    marginTop: "5px",
                                    marginBottom: 0,
                                    fontSize: "12px",
                                }}
                            >
                                Use at least 12 characters.
                            </p>
                        </div>

                        {/* CONFIRM PASSWORD */}
                        <div style={fieldStyle}>
                            <label
                                htmlFor="invitedConfirmPassword"
                                style={labelStyle}
                            >
                                Confirm Password
                            </label>

                            <input
                                id="invitedConfirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                minLength={12}
                                style={inputStyle}
                                required
                            />
                        </div>

                        {/* ERROR MESSAGE */}
                        {error && (
                            <p
                                className="login-message"
                                role="alert"
                            >
                                {error}
                            </p>
                        )}

                        {/* ACTIVATE BUTTON */}
                        <button
                            type="submit"
                            disabled={submitting}
                            style={{
                                width: "100%",
                                minHeight: "46px",
                                marginTop: "7px",
                                padding: "10px 16px",
                            }}
                        >
                            {submitting
                                ? "Activating..."
                                : "Activate Account"}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
