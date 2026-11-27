"use client";

import Link from "next/link";
import { Props } from "../types/themebtn";

const ThemeBtn = ({
  text = "",
  url,
  className = "",
  icon,
  type = "button",
  disabled = false,
  onClick,
}: Props) => {
  const classes = `th-btn ${className}`;

  const content = (
    <>
      {icon && <span className="th-btn-icon">{icon}</span>}
      {text && <span className="th-btn-text">{text}</span>}
    </>
  );

  if (url) {
    return (
      <Link
        href={disabled ? "#" : url}
        onClick={(e) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          onClick?.();
        }}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      {content}
    </button>
  );
};

export default ThemeBtn;
