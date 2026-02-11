"use client";

interface AlertBannerProps {
  type: "danger" | "success" | "warning";
  message: string;
}

const styles = {
  danger: "bg-red-600 text-white",
  success: "bg-emerald-600 text-white",
  warning: "bg-orange-500 text-white",
};

export default function AlertBanner({ type, message }: AlertBannerProps) {
  return (
    <div
      className={`rounded-lg p-5 text-center text-xl font-bold ${styles[type]}`}
    >
      {message}
    </div>
  );
}
