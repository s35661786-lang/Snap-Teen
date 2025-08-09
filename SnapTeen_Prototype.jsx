/*
SnapTeen_Prototype.jsx
A single-file React component prototype (web) for a teen-friendly Snapchat-like app.

Uses browser camera (getUserMedia) to take photos (and future video extension)

Applies simple filters, stickers, and captions

Ephemeral messages stored in localStorage with automatic expiry

Basic content moderation (client-side profanity filter) and reporting/blocking UI

Privacy-first defaults: no location sharing, DMs limited to friends, age-gate prompt

Requirements to run:

Create React app (Vite or CRA) with TailwindCSS enabled (Tailwind classes used).

Put this file in src/components and import into your App.

Notes:

This is a front-end prototype for learning and iteration. For production you'd add backend services, secure auth, server-side moderation, and parental-consent flows as required by law.
*/

import React, { useEffect, useRef, useState } from "react";

// Simple profanity list (for demo only) - extend or replace with server-based moderation in production
const PROFANITY = ["badword1", "badword2", "damn", "hell"];

// Utility: expiry handling for ephemeral messages
const saveSnaps = (snaps) => {
localStorage.setItem("snapteen_snaps", JSON.stringify(snaps));
};
const loadSnaps = () => {
try {
const raw = localStorage.getItem("snapteen_snaps");
if (!raw) return [];
const arr = JSON.parse(raw);
const now = Date.now();
// filter expired
return arr.filter((s) => s.expiresAt > now);
} catch (e) {
return [];
}
};

export default function SnapTeenPrototype() {
const videoRef = useRef(null);
const canvasRef = useRef(null);
const [stream, setStream] = useState(null);
const [facingMode, setFacingMode] = useState("user"); // front camera default
const [snaps, setSnaps] = useState(loadSnaps());
const [stickerMode, setStickerMode] = useState(null);
const [caption, setCaption] = useState("");
const [ageConfirmed, setAgeConfirmed] = useState(false);
const [username, setUsername] = useState("TeenUser");
const [friends, setFriends] = useState(["Alex", "Priya", "Ravi"]);
const [blocked, setBlocked] = useState([]);
const [reports, setReports] = useState([]);

useEffect(() => {
// update localStorage when snaps change
saveSnaps(snaps);
}, [snaps]);

useEffect(() => {
// keep cleaning expired snaps every minute
const id = setInterval(() => {
setSnaps((s) => s.filter((sn) => sn.expiresAt > Date.now()));
}, 60000);
return () => clearInterval(id);
}, []);

useEffect(() => {
startCamera();
return stopCamera;
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [facingMode]);

async function startCamera() {
stopCamera();
try {
const s = await navigator.mediaDevices.getUserMedia({
video: { facingMode },
audio: false,
});
setStream(s);
if (videoRef.current) videoRef.current.srcObject = s;
} catch (e) {
console.error("camera error", e);
alert("Camera access required for taking snaps. Please allow camera access.");
}
}

function stopCamera() {
if (stream) {
stream.getTracks().forEach((t) => t.stop());
setStream(null);
}
}

function takePhoto() {
const video = videoRef.current;
const canvas = canvasRef.current;
if (!video || !canvas) return;
canvas.width = video.videoWidth;
canvas.height = video.videoHeight;
const ctx = canvas.getContext("2d");
// draw current frame
ctx.drawImage(video, 0, 0);

// apply a simple filter example (grayscale/sepia) via globalComposite or pixel manipulation
// We'll allow CSS filter styles instead when showing the photo as image.
const dataURL = canvas.toDataURL("image/png");

// Basic moderation: check caption for profanity
const lower = caption.toLowerCase();
const flagged = PROFANITY.some((p) => lower.includes(p));

if (flagged) {
alert("Your caption contains words that are not allowed. Please change it.");
return;
}

// create ephemeral snap that expires in 24 hours (86400000 ms)
const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
const snap = {
id: "snap_" + Date.now(),
from: username,
to: friends.slice(0, 1), // for demo send to first friend
dataURL,
caption,
sticker: stickerMode,
createdAt: Date.now(),
expiresAt,
};

setSnaps((s) => [snap, ...s]);
setCaption("");
setStickerMode(null
