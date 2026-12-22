"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ASK, EMAIL, HELLO, REPLIES, RESTART, TOPICS, type Reply } from "@/content/contact";
import Eyes from "./Eyes";
import styles from "./ContactChat.module.css";

/**
 * 대화형 연락. 버튼마다 답과 다음 버튼이 달라요 (글은 content/contact.ts).
 * 고른 문장과 쓴 글은 이 화면에만 있다가 메일 앱으로 넘어가요 (서버로 보내거나 저장하지 않음).
 * 한글은 메일 주소 안에서 한 자가 아홉 자로 늘어나고, 너무 긴 주소는 메일 앱이 열리지 않을 수 있어서 200자까지만 받아요.
 */
const MAX = 200;

export default function ContactChat() {
  const [topic, setTopic] = useState<string | null>(null);
  const [picked, setPicked] = useState<Reply | null>(null);
  const [answered, setAnswered] = useState(false);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const timer = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);
  const subject = picked ? picked.subject : topic ? TOPICS[topic].subject : undefined;
  const waiting = picked !== null && !answered;

  // 케이스 페이지의 "이 프로젝트 이야기하기"로 왔는지 주소에서 확인
  useEffect(() => {
    const key = new URLSearchParams(window.location.search).get("talk");
    if (key && Object.hasOwn(TOPICS, key)) setTopic(key);
    return () => window.clearTimeout(timer.current);
  }, []);

  // 누른 버튼이 사라지므로 키보드 위치를 대화로 옮김. Tab을 누르면 바로 다음 버튼으로 이어짐
  const pick = (reply: Reply) => {
    window.clearTimeout(timer.current);
    setPicked(reply);
    setAnswered(false);
    setSent(false);
    logRef.current?.focus({ preventScroll: true });
    timer.current = window.setTimeout(() => setAnswered(true), 600);
  };

  const restart = () => {
    window.clearTimeout(timer.current);
    setPicked(null);
    setAnswered(false);
    setSent(false);
    logRef.current?.focus({ preventScroll: true });
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const body = text.trim().replace(/\r?\n/g, "\r\n");
    const link = document.createElement("a");
    link.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject ?? "")}&body=${encodeURIComponent(body)}`;
    link.click();
    setSent(true);
  };

  return (
    <div className={styles.chat}>
      <div className={styles.face}>
        <Eyes blink={Boolean(answered && picked?.blink)} />
      </div>
      <div className={styles.talk}>
        <div ref={logRef} tabIndex={-1} className={styles.log} role="log" aria-label="대화">
          <p className={styles.bubble}>{HELLO}</p>
          <p className={styles.bubble}>{topic ? TOPICS[topic].ask : ASK}</p>
          {picked ? (
            <p key={picked.say} className={`${styles.bubble} ${styles.mine} ${styles.pop}`}>
              {picked.say}
            </p>
          ) : null}
          {picked && answered ? <p className={`${styles.bubble} ${styles.pop}`}>{picked.answer}</p> : null}
        </div>

        {picked === null ? (
          <div className={styles.replies} role="group" aria-label="빠른 답">
            {REPLIES.map((reply) => (
              <button key={reply.say} type="button" className={styles.reply} onClick={() => pick(reply)}>
                {reply.say}
              </button>
            ))}
          </div>
        ) : null}

        {subject && !waiting ? (
          <>
            <form className={styles.form} onSubmit={send}>
              <label className="srOnly" htmlFor="contact-message">
                메일로 보낼 글
              </label>
              <textarea
                id="contact-message"
                className={styles.input}
                rows={2}
                maxLength={MAX}
                required
                placeholder={`한 줄 남겨 주세요 (${MAX}자까지)`}
                value={text}
                onChange={(event) => {
                  setText(event.target.value);
                  event.target.setCustomValidity(event.target.value && !event.target.value.trim() ? "보낼 글을 적어 주세요." : "");
                }}
              />
              <button type="submit" className={styles.send}>
                보내기
              </button>
            </form>
            <p className={styles.note} role="status">
              {sent ? "메일 앱에서 보내기를 눌러 주세요. 앱이 열리지 않으면 아래 주소로 보내 주세요." : ""}
            </p>
          </>
        ) : null}

        {picked && answered ? (
          <div className={`${styles.replies} ${styles.pop}`}>
            {picked.next?.map((item) =>
              item.href.startsWith("https") ? (
                <a key={item.href} className={styles.reply} href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.label} <span aria-hidden="true">↗</span>
                  <span className="srOnly">새 탭에서 열림</span>
                </a>
              ) : item.href.startsWith("#") ? (
                <a key={item.href} className={styles.reply} href={item.href}>
                  {item.label}
                </a>
              ) : (
                <Link key={item.href} className={styles.reply} href={item.href}>
                  {item.label}
                </Link>
              ),
            )}
            <button type="button" className={styles.again} onClick={restart}>
              <span className="textLink textLinkOn">{RESTART}</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
