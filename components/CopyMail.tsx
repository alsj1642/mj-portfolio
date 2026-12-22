"use client";

import { useEffect, useRef, useState } from "react";
import { EMAIL } from "@/content/contact";
import styles from "./Contact.module.css";

/** 메일 주소 복사 버튼. 누르면 옆에 알림이 잠깐 나와요. */
export default function CopyMail() {
  const [message, setMessage] = useState("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    let done = "메일 주소를 복사했어요";
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      done = "복사하지 못했어요. 주소를 직접 골라 복사해 주세요";
    }
    setMessage(done);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2500);
  };

  return (
    <>
      <button type="button" className={styles.copy} onClick={copy} aria-label="메일 주소 복사">
        복사
      </button>
      <span className={styles.toast} role="status">
        {message}
      </span>
    </>
  );
}
